import { requireStaff } from '@/lib/auth/require-staff';
import { loadDraft } from '@/features/content/service';
import { contentFields } from '@/features/content/fields';
import { currentSnapshot } from '@/features/content/current-snapshot';
import ArchivedDraftCopy from '@/features/content/ArchivedDraftCopy';
import { ContentEditor } from '@/features/content/ContentEditor';
import {randomUUID} from 'node:crypto';
import {isVisualPage,previewOrigin} from '@/lib/generated/platform/visual-editor';
import SavedDraftPreview from '@/features/content/SavedDraftPreview';
import {draftName} from '@/features/content/draft-details';
export default async function ContentDraftPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<Record<string,string|string[]|undefined>> }) {
  let data;
  try {
    const { id } = await params;
    data = await Promise.all([requireStaff(['admin', 'editor']), loadDraft(id)]);
  } catch {
    return <p role="alert">無法載入草稿。請檢查草稿編號和當前權限或稍後重試。</p>;
  }
  const [actor, draft] = data;
  const fields = contentFields.filter(field => field.editable && (actor.role === 'admin' || !field.adminOnly))
    .map(({ path, pages, type, maxLength, icuSignature, mediaPurpose }) => ({ path, pages, type, maxLength, icuSignature, mediaPurpose }));
  const websiteOrigin = previewOrigin(process.env.WEBSITE_ORIGIN);
  const initialChannel = randomUUID();
  const query = await searchParams;
  if(query.view==='saved') {
    return <><h1>已保存的草稿預覽</h1><p>{draftName(draft)} · 版本 {draft.version}</p>
      <SavedDraftPreview id={draft.id} initialChannel={initialChannel} fields={fields} websiteOrigin={websiteOrigin} snapshot={draft.snapshot}
        initialPage={isVisualPage(query.page)?query.page:'/'} initialLocale={query.locale==='zh-hant'||query.locale==='ja'?query.locale:'en'}
        initialHash={typeof query.section==='string'&&/^#[\w-]+$/.test(query.section)?query.section:''}/></>;
  }
  return <><ContentEditor key={draft.id} initialChannel={initialChannel} websiteOrigin={websiteOrigin} initial={draft} fields={fields} admin={actor.role === 'admin'} legacyMedia={Object.fromEntries(Object.entries(currentSnapshot.media).map(([key, slot]) => [key, slot.url]))} />
    <ArchivedDraftCopy snapshot={draft.snapshot} />
  </>;
}
