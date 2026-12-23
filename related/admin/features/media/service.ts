import 'server-only';
import { randomUUID } from 'node:crypto';
import { createClient as sdkClient } from '@supabase/supabase-js';
import type { Database, Json } from '@/lib/generated/database';
import type { ApiResult, UUID } from '@/lib/generated/platform/core';
import type { ContentSnapshot, MediaSlot } from '@/lib/generated/platform/content';
import { createClient } from '@/lib/auth/server';
import { requireStaff } from '@/lib/auth/require-staff';
import { enforceRateLimit } from '@/lib/http/rate-limit';
import { HttpError } from '@/lib/http/result';
import { inspectMedia, mediaProfiles, validateUpload, type UploadInput, type MediaMetadata } from './validate';
import { parseMediaLibraryQuery, type MediaSearchParams, type MediaLibraryPage } from './library-query';
import { uploadProfiles } from './upload-profiles';
import { currentSnapshot } from '@/features/content/current-snapshot';
import { withBrandContent } from '@/lib/generated/platform/brand-content';
type Asset = Database['public']['Tables']['media_assets']['Row'];
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
function trusted() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL; const key = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new HttpError('UNAVAILABLE', 503);
  return sdkClient<Database>(url, key, { auth: { persistSession: false, autoRefreshToken: false }, global: { fetch: (resource, options) => fetch(resource, { ...options, cache: 'no-store' }) } });
}
function sql(error: { code?: string } | null) {
  if (!error) return;
  if (error.code === '42501') throw new HttpError('FORBIDDEN', 403);
  if (error.code === 'P0002') throw new HttpError('NOT_FOUND', 404);
  if (error.code === '23505') throw new HttpError('CONFLICT', 409);
  if (error.code === '22023') throw new HttpError('INVALID_INPUT', 400);
  throw new HttpError('UNAVAILABLE', 503);
}
async function result<T>(operation: () => Promise<T>): Promise<ApiResult<T>> { try { return { ok: true, data: await operation() }; } catch (error) { return { ok: false, error: error instanceof HttpError ? error.code : 'UNAVAILABLE', requestId: randomUUID() }; } }
function identity(id: string) { if (!uuid.test(id || '')) throw new HttpError('INVALID_INPUT', 400); }
async function writer(admin = false) { const actor = await requireStaff(admin ? ['admin'] : ['admin', 'editor']); await enforceRateLimit('write', actor.userId); return actor; }
async function assets(id?: string): Promise<Asset[]> {
  const client = await createClient(); const response = await client.rpc('get_media_assets', id ? { asset_id: id } : {}); sql(response.error); return response.data as unknown as Asset[];
}
async function hostLimit(client: ReturnType<typeof trusted>) {
  const bucket = await client.storage.getBucket('media-originals');
  if (bucket.error || !Number.isSafeInteger(bucket.data?.file_size_limit) || !bucket.data?.file_size_limit || bucket.data.public) throw new HttpError('UNAVAILABLE', 503);
  const hostCap = Number(process.env.MEDIA_STORAGE_MAX_BYTES);
  if (!Number.isSafeInteger(hostCap) || hostCap <= 0) throw new HttpError('UNAVAILABLE', 503);
  return Math.min(bucket.data.file_size_limit, hostCap);
}
export async function createUpload(input: UploadInput): Promise<ApiResult<{ assetId: UUID; uploadUrl: string; maxBytes: number }>> {
  return result(async () => {
    await writer(); const service = trusted(); validateUpload(input, await hostLimit(service));
    const client = await createClient(); const created = await client.rpc('create_media_upload', { file_name: input.fileName, advertised_size: input.size, mime: input.mime, usage_key: input.profile }); sql(created.error);
    const asset = created.data as { assetId: string; path: string; maxBytes: number };
    const signed = await service.storage.from('media-originals').createSignedUploadUrl(asset.path, { upsert: false });
    if (signed.error || !signed.data) throw new HttpError('UNAVAILABLE', 503);
    return { assetId: asset.assetId, uploadUrl: signed.data.signedUrl, maxBytes: Math.min(asset.maxBytes, await hostLimit(service)) };
  });
}
export async function completeUpload(input: { assetId: UUID }): Promise<ApiResult<MediaSlot>> {
  return result(async () => {
    const actor = await writer(); identity(input?.assetId); const asset = (await assets(input.assetId))[0];
    if (!asset) throw new HttpError('NOT_FOUND', 404);
    if (asset.created_by !== actor.userId) throw new HttpError('FORBIDDEN', 403);
    if (asset.status !== 'pending') throw new HttpError('CONFLICT', 409);
    const service = trusted(); const cap = await hostLimit(service);
    validateUpload({ fileName: asset.file_name, size: asset.advertised_size, mime: asset.mime, profile: asset.usage_key }, cap);
    const info = await service.storage.from('media-originals').info(asset.original_path);
    if (info.error || info.data?.size !== asset.advertised_size || info.data.size > cap) throw new HttpError('INVALID_INPUT', 400);
    const downloaded = await service.storage.from('media-originals').download(asset.original_path);
    if (downloaded.error || !downloaded.data) throw new HttpError('INVALID_INPUT', 400);
    if (downloaded.data.size !== asset.advertised_size || downloaded.data.size > cap) throw new HttpError('INVALID_INPUT', 400);
    const metadata = await inspectMedia(Buffer.from(await downloaded.data.arrayBuffer()), { fileName: asset.file_name, size: asset.advertised_size, mime: asset.mime, profile: asset.usage_key }, cap);
    const completed = await service.rpc('complete_media_asset', { asset_id: asset.id, actor_id: actor.userId, metadata: metadata as unknown as Json }); sql(completed.error);
    const profile = mediaProfiles[asset.usage_key as keyof typeof mediaProfiles];
    return { assetId: asset.id, url: `/api/media/${asset.id}`, alt: '', kind: profile.kind as 'image' | 'video', profile: profile.profile };
  });
}
/** Copies before attestation. The caller passes the exact version/snapshot it already loaded. */
export async function prepareReleaseAssets(draftId: UUID, expected?: { version: number; snapshot: ContentSnapshot }): Promise<void> {
  const actor = await requireStaff(['admin']); identity(draftId);
  const client = await createClient(); const draft = await client.rpc('get_content_draft', { id: draftId }); sql(draft.error);
  const current = draft.data as unknown as { version: number; snapshot: ContentSnapshot } | null;
  if (!current) throw new HttpError('NOT_FOUND', 404);
  if (expected && (current.version !== expected.version || JSON.stringify(current.snapshot) !== JSON.stringify(expected.snapshot))) throw new HttpError('CONFLICT', 409);
  const service = trusted();
  const releaseBucket = await service.storage.getBucket('media-releases');
  if (releaseBucket.error || !releaseBucket.data || releaseBucket.data.public || !releaseBucket.data.file_size_limit) throw new HttpError('UNAVAILABLE', 503);
  for (const [usage, slot] of Object.entries(current.snapshot.media)) {
    if (!slot.assetId) continue; // Original /assets references are never copied.
    const asset = (await assets(slot.assetId))[0];
    if (!asset || !['ready', 'archived'].includes(asset.status) || asset.usage_key !== usage || !asset.metadata) throw new HttpError('INVALID_INPUT', 400);
    const metadata = asset.metadata as unknown as MediaMetadata;
    const destination = `releases/${asset.id}/${metadata.sha256}`;
    if (!asset.release_path) {
      if (asset.status !== 'ready') throw new HttpError('INVALID_INPUT', 400);
      const downloaded = await service.storage.from('media-originals').download(asset.original_path);
      if (downloaded.error || !downloaded.data) throw new HttpError('UNAVAILABLE', 503);
      const bytes = Buffer.from(await downloaded.data.arrayBuffer());
      const verified = await inspectMedia(bytes, { fileName: asset.file_name, size: asset.advertised_size, mime: asset.mime, profile: usage }, await hostLimit(service));
      if (verified.sha256 !== metadata.sha256) throw new HttpError('INVALID_INPUT', 400);
      const copied = await service.storage.from('media-releases').upload(destination, bytes, { contentType: asset.mime, upsert: false });
      // Existing orphan is reusable only after verifying its exact bytes, never based on its name alone.
      if (copied.error) {
        const orphan = await service.storage.from('media-releases').download(destination);
        if (orphan.error || !orphan.data || Buffer.compare(Buffer.from(await orphan.data.arrayBuffer()), bytes) !== 0) throw new HttpError('UNAVAILABLE', 503);
      }
      const marked = await service.rpc('mark_media_copy', { asset_id: asset.id, actor_id: actor.userId }); sql(marked.error);
    }
  }
}
export async function archiveAsset(assetId: UUID): Promise<ApiResult<null>> { return result(async () => { await writer(); identity(assetId); const client = await createClient(); const archived = await client.rpc('archive_media_asset', { asset_id: assetId }); sql(archived.error); return null; }); }
export async function loadMediaLibrary(input: MediaSearchParams = {}) {
  const actor = await requireStaff(['admin', 'editor']);
  const query = parseMediaLibraryQuery(input, Object.keys(mediaProfiles));
  const client = await createClient();
  const service = trusted();
  const [response, published, hostCap] = await Promise.all([
    client.rpc('list_media_library', { search: query.q, usage_key: query.usage || undefined, asset_status: query.status || undefined, reference_state: query.reference || undefined, page: query.page }),
    client.rpc('get_published_content'),
    hostLimit(service),
  ]);
  sql(response.error); sql(published.error);
  const library = response.data as unknown as MediaLibraryPage;
  const previews = library.items.map(asset => ({ ...asset, previewUrl: asset.status === 'pending' ? null : `/api/media/preview?assetId=${asset.id}` }));
  const publication = published.data as unknown as { releaseId: UUID; snapshot: ContentSnapshot } | null;
  const snapshot = publication ? withBrandContent(publication.snapshot) : currentSnapshot;
  const websiteOrigin = process.env.WEBSITE_ORIGIN ? new URL(process.env.WEBSITE_ORIGIN).origin : null;
  return { releaseId: publication?.releaseId || null, canRemove: actor.role === 'admin', assets: previews, total: library.total, page: library.page, pageSize: library.pageSize, query, hostCap, profiles: uploadProfiles(snapshot.media, websiteOrigin, hostCap, Boolean(publication)) };
}

export type MediaOption = { id: string; fileName: string };
export type MediaOptionCursor = { createdAt: string; id: string };
export type MediaOptionPage = { items: MediaOption[]; nextCursor: MediaOptionCursor | null };
export async function listMediaOptions(input: { usageKey: string; q: string; cursor?: MediaOptionCursor }): Promise<ApiResult<MediaOptionPage>> {
  return result(async () => {
    await requireStaff(['admin', 'editor']);
    if (!input || typeof input.usageKey !== 'string' || !Object.hasOwn(mediaProfiles, input.usageKey) || typeof input.q !== 'string' || input.q.length > 100) throw new HttpError('INVALID_INPUT', 400);
    if (input.cursor) { identity(input.cursor.id); if (typeof input.cursor.createdAt !== 'string' || input.cursor.createdAt.length > 40 || !Number.isFinite(Date.parse(input.cursor.createdAt))) throw new HttpError('INVALID_INPUT', 400); }
    const client = await createClient();
    const response = await client.rpc('list_media_options', { usage_key: input.usageKey, search: input.q, ...(input.cursor ? { after_created_at: input.cursor.createdAt, after_id: input.cursor.id } : {}) });
    sql(response.error); return response.data as unknown as MediaOptionPage;
  });
}

export async function previewAsset(assetId: string, headOnly = false) {
  await requireStaff(['admin', 'editor']); identity(assetId);
  const asset = (await assets(assetId))[0];
  if (!asset || asset.status === 'pending') throw new HttpError('NOT_FOUND', 404);
  if (headOnly) return new Response(null, {headers:{'Content-Type':asset.mime,'Cache-Control':'private, no-store, max-age=0','X-Content-Type-Options':'nosniff'}});
  const service = trusted(); await hostLimit(service);
  const signed = await service.storage.from('media-originals').createSignedUrl(asset.original_path, 600);
  if (signed.error || !signed.data) throw new HttpError('UNAVAILABLE', 503);
  const response = await fetch(signed.data.signedUrl, { cache: 'no-store' });
  if (!response.ok) throw new HttpError('NOT_FOUND', 404);
  return new Response(response.body, { headers: { 'Content-Type': asset.mime, 'Cache-Control': 'private, no-store, max-age=0', 'X-Content-Type-Options': 'nosniff' } });
}
