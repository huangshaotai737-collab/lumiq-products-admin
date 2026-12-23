import type { ContentSnapshot } from '@/lib/generated/platform/content';
import { isActiveBrandContentField } from '@/lib/generated/platform/brand-replacements';
import profiles from './profiles.json';
import { mediaPageKeys } from './page-categories';
import { mediaPresentation } from './presentation';

export function uploadProfiles(media: ContentSnapshot['media'], websiteOrigin: string | null, hostCap: number, published: boolean) {
  const preview = (key: string) => {
    const slot = media[key];
    if (slot?.assetId) return `/api/media/preview?assetId=${slot.assetId}`;
    const url = slot?.url || profiles[key as keyof typeof profiles].legacyUrl;
    return websiteOrigin ? new URL(url, websiteOrigin).href : null;
  };
  const active = Object.entries(profiles).filter(([key]) => isActiveBrandContentField(`media.${key}.assetId`));
  return active.map(([key, value]) => {
    const presentation = mediaPresentation(key);
    return { key, pages: mediaPageKeys(key), ...presentation, kind: media[key]?.displayKind ?? value.kind, profile: value.profile,
      label: `${presentation.group} · ${presentation.title}`,
      hidden: Boolean(media[key]?.hidden), published: Boolean(published && media[key]),
      previewUrl: media[key]?.hidden ? null : preview(key), posterUrl: value.kind === 'video' && value.companions.length ? preview(value.companions[0]) : null,
      previewSource: media[key]?.hidden ? '已從官網移除' : published && media[key] ? '官網目前素材' : '原始參考素材',
      maxBytes: Math.min(hostCap, 'flexible' in value && value.flexible ? 52428800 : value.kind === 'image' ? 20971520 : 52428800), mimes: value.mimes as string[],
      companions: value.companions.map(companion => mediaPresentation(companion).title),
      reason: 'readOnlyReason' in value ? value.readOnlyReason : null,
      constraints: 'flexible' in value && value.flexible ? '圖片或影片可互換；保留原始比例；圖片最多 20 MiB，影片最多 50 MiB / 600 秒（受儲存上限限制）' : 'duration' in value ? `${value.width}:${value.height}；${value.duration === null ? '最長 600 秒' : value.duration + ' 秒（±1/24秒）'}；${value.codec}` : `${'width' in value ? `${value.width}:${value.height}；` : ''}JPEG / PNG / WebP`,
    };
  });
}
export type UploadProfile = ReturnType<typeof uploadProfiles>[number];
