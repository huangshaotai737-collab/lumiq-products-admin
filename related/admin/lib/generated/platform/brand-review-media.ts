// Generated from contracts/ by scripts/sync-platform-contracts.mjs. Do not edit.
import type {ContentField, MediaSlot} from './content';
import {friendsCardImage, friendsImages} from './brand-friends-media';

export const aboutFilm = {
  video: 'asset_7f3006d2b59646e4',
  poster: 'asset_20b2ef3c8c8e8f76',
} as const;

const slots: {id: string; url: string; alt: string; kind: MediaSlot['kind']; profile: string; page: string}[] = [
  {"id": "asset_e650abfb45f37a0f", "url": "/assets/print-detail/specifications-20261201/book-angle-reference.png", "alt": "Print 精裝書角度展示", "kind": "image", "profile": "product-media", "page": "/products/print"},
  {"id": "asset_b5d6d64a6cf27b95", "url": "/assets/tablet-detail/branching-20261201/forest-tablet.png", "alt": "Tablet 森林故事互動畫面", "kind": "image", "profile": "product-media", "page": "/products/tablet"},
  {"id": "asset_3769f79088f4f0ea", "url": "/assets/ola-go-detail/cutout-20261202/ola-and-go-transparent.png", "alt": "Ola 與 Go 組合展示", "kind": "image", "profile": "product-media", "page": "/products/ola-go"},
  {"id": "asset_bfb51a155fbe2ed5", "url": "/assets/ola-detail/generated/ola-hero-b-original-cutout-20261119.png", "alt": "Ola 新版主視覺", "kind": "image", "profile": "product-media", "page": "/products/ola"},
  {"id": "asset_ad6490416e31357e", "url": "/assets/ola-detail/lighting-20261126/conversation-front-bright.png", "alt": "Ola 對話展示", "kind": "image", "profile": "product-media", "page": "/products/ola"},
  {"id": "asset_621edc0e53bebe35", "url": "/assets/ola-scenes-20261126/conversation-neutral.png", "alt": "Ola 日常對話情境", "kind": "image", "profile": "product-media", "page": "/products/ola"},
  {"id": "asset_04c9fb6a10155543", "url": "/assets/tablet-detail/generated/tablet-active-story-time-back-muted-20261001.png", "alt": "Tablet 共讀情境", "kind": "image", "profile": "product-media", "page": "/products/tablet"},
  {"id": "asset_ad66132108f14efa", "url": "/assets/tablet-detail/adfree-20261201/side-reading.png", "alt": "Tablet 安心閱讀畫面", "kind": "image", "profile": "product-media", "page": "/products/tablet"},
  {"id": "asset_68344d78888c38d9", "url": "/assets/orb-detail/photo-frame-ui-20261208/family-1.jpg", "alt": "Orb 家庭相簿照片 1", "kind": "image", "profile": "product-media", "page": "/products/nest"},
  {"id": "asset_b8406137f822bd54", "url": "/assets/orb-detail/photo-frame-ui-20261208/family-2.jpg", "alt": "Orb 家庭相簿照片 2", "kind": "image", "profile": "product-media", "page": "/products/nest"},
  {"id": "asset_c00c514fed7261bc", "url": "/assets/orb-detail/photo-frame-ui-20261208/family-3.jpg", "alt": "Orb 家庭相簿照片 3", "kind": "image", "profile": "product-media", "page": "/products/nest"},
  {"id": "asset_11227fb5e2912161", "url": "/assets/tablet-detail/videos-20261201/classic-stories-720p-transparent.webm", "alt": "classic-stories-720p-transparent", "kind": "video", "profile": "product-media", "page": "/products/tablet"},
  {"id": "asset_0e98cd78902c1773", "url": "/assets/tablet-detail/videos-20261201/imagime-720p.mp4", "alt": "imagime-720p", "kind": "video", "profile": "product-media", "page": "/products/tablet"},
  {"id": "asset_52c509a8ad882315", "url": "/assets/ola-go-detail/videos-720p-20261201/weather-transparent.webm", "alt": "weather-transparent", "kind": "video", "profile": "product-media", "page": "/products/ola-go"},
  {"id": "asset_34b3aede365d9e46", "url": "/assets/ola-go-detail/videos-720p-20261201/dock-front-flash-transparent.webm", "alt": "dock-front-flash-transparent", "kind": "video", "profile": "product-media", "page": "/products/ola-go"},
  {"id": "asset_4f2cebcc959a5abf", "url": "/assets/orb-detail/recipe-video-20261201/recipe-ui-1080p.mp4", "alt": "recipe-ui-1080p", "kind": "video", "profile": "product-media", "page": "/products/nest"},
  {"id": "asset_4533ddc8b3d50254", "url": "/assets/orb-detail/calendar-video-20261201/calendar-alpha-1080p.webm", "alt": "calendar-alpha-1080p", "kind": "video", "profile": "product-media", "page": "/products/nest"},
  {"id": "asset_9c257fffc0ee83c8", "url": "/assets/ola-go-detail/videos-720p-20261201/sos-gold-codewaves-transparent.webm", "alt": "sos-gold-codewaves-transparent", "kind": "video", "profile": "product-media", "page": "/products/ola-go"},
  {"id": "asset_5723108ad6847863", "url": "/assets/ola-go-detail/videos-720p-20261201/voice-transparent.webm", "alt": "voice-transparent", "kind": "video", "profile": "product-media", "page": "/products/ola-go"},
  {"id": "asset_232188be390891f6", "url": "/assets/ola-go-detail/transfer-video-20261208/ola-to-go-transfer-4s-v4.mp4", "alt": "ola-to-go-transfer-4s-v4", "kind": "video", "profile": "product-media", "page": "/products/ola-go"},
  {"id": "asset_ffdf5cbbf1ff2d17", "url": "/assets/tablet-detail/reading-design-20261202/tablet-turn-transparent.webm", "alt": "tablet-turn-transparent", "kind": "video", "profile": "product-media", "page": "/products/tablet"},
  {"id": "asset_1844abe25ab45c7a", "url": "/assets/print-detail/videos-20261201/imagime-story-r3-720p.mp4", "alt": "imagime-story-r3-720p", "kind": "video", "profile": "product-media", "page": "/products/print"},
  {"id": "asset_40dd913d078f8fdd", "url": "/assets/print-detail/videos-20261201/hardcover-close-center-r2-720p.mp4", "alt": "hardcover-close-center-r2-720p", "kind": "video", "profile": "product-media", "page": "/products/print"},
  {"id": "asset_1ebf7d5ab4ccf2f2", "url": "/assets/ola-detail/projection-video-20261126/projection-final-1080-transparent.webm", "alt": "projection-final-1080-transparent", "kind": "video", "profile": "product-media", "page": "/products/ola"},
  {"id": "asset_9a5f024165d69f37", "url": "/assets/ola-detail/character-composite-20261202/character-rotation.webm", "alt": "character-rotation", "kind": "video", "profile": "product-media", "page": "/products/ola"},
  {id: aboutFilm.video, url: '/assets/story/review-20261205/brand-film.mp4', alt: 'LUMIQ brand film', kind: 'video', profile: 'film', page: '/about'},
  {id: aboutFilm.poster, url: '/assets/story/review-20261205/brand-film-poster.jpg', alt: 'LUMIQ brand film poster', kind: 'image', profile: 'public-content', page: '/about'},
  {id: "asset_ae08e0897f0650ee", url: "/assets/companions-20261205/six-friends.webp", alt: "LUMIQ Friends", kind: "image", profile: "public-content", page: "/"},
  {id: "asset_e4920e7576b9422a", url: "/assets/home-collection-20261207/zh-hant-learn.webp", alt: "繁中・親子共讀", kind: "image", profile: "public-content", page: "/"},
  {id: "asset_2b380b00604b28a0", url: "/assets/home-collection-20261207/zh-hant-connect.webp", alt: "繁中・日常對話", kind: "image", profile: "public-content", page: "/"},
  {id: "asset_9f1fc7e226616b34", url: "/assets/home-collection-20261207/zh-hant-care.webp", alt: "繁中・家庭生活", kind: "image", profile: "public-content", page: "/"},
  {id: "asset_d9a7f0a96b417136", url: "/assets/home-collection-20261207/en-learn.webp", alt: "英文・親子共讀", kind: "image", profile: "public-content", page: "/"},
  {id: "asset_7fb02b53eec25a0f", url: "/assets/home-collection-20261207/en-connect.webp", alt: "英文・日常對話", kind: "image", profile: "public-content", page: "/"},
  {id: "asset_91286ae3f192e3b0", url: "/assets/home-collection-20261207/en-care.webp", alt: "英文・家庭生活", kind: "image", profile: "public-content", page: "/"},
  {id: "asset_8fb48def13c748f1", url: "/assets/home-collection-20261207/ja-learn.webp", alt: "日文・親子共讀", kind: "image", profile: "public-content", page: "/"},
  {id: "asset_b61f8af3b7d34200", url: "/assets/home-collection-20261207/ja-connect.webp", alt: "日文・日常對話", kind: "image", profile: "public-content", page: "/"},
  {id: "asset_8ff5c367534eb9b6", url: "/assets/home-collection-20261207/ja-care.webp", alt: "日文・家庭生活", kind: "image", profile: "public-content", page: "/"},
  {id: "asset_97a2d64f0d455ec5", url: "/assets/ola-detail/character-composite-20261202/character-gold.webp", alt: "金髮角色示範", kind: "image", profile: "public-content", page: "/products/ola"},
  {id: "asset_1f66db15b93c020d", url: "/assets/ola-detail/character-composite-20261202/character-blue.webp", alt: "藍髮角色示範", kind: "image", profile: "public-content", page: "/products/ola"},
  {...friendsCardImage, kind: 'image', profile: 'public-content', page: '/products'},
  {"id": "asset_341ef7b702c55829", "url": "/assets/ola-scenes-20261124/family-v2.webp", "alt": "Ola・家庭交流", "kind": "image", "profile": "product-media", "page": "/products/ola"},
  {"id": "asset_62e4def76bb22b68", "url": "/assets/ola-scenes-20261124/conversation-v2.webp", "alt": "Ola・餐桌使用", "kind": "image", "profile": "product-media", "page": "/products/ola"},
  {"id": "asset_d43acc9c69990a25", "url": "/assets/ola-scenes-20261124/work-v2.webp", "alt": "Ola・居家辦公", "kind": "image", "profile": "product-media", "page": "/products/ola"},
  {"id": "asset_0254cba4e56b1334", "url": "/assets/ola-scenes-20261124/reading-v2.webp", "alt": "Ola・閱讀陪伴", "kind": "image", "profile": "product-media", "page": "/products/ola"},
  {"id": "asset_d5013e20783f6a2b", "url": "/assets/print-detail/scenes-wide-20261201/solo-reading.webp", "alt": "Print・獨自閱讀", "kind": "image", "profile": "product-media", "page": "/products/print"},
  {"id": "asset_756634a1be11f056", "url": "/assets/print-detail/scenes-wide-20261201/bookshelf.webp", "alt": "Print・書架", "kind": "image", "profile": "product-media", "page": "/products/print"},
  {"id": "asset_d45bfe2a37d1e2e5", "url": "/assets/print-detail/scenes-wide-20261201/table-reading.webp", "alt": "Print・翻閱故事", "kind": "image", "profile": "product-media", "page": "/products/print"},
  {"id": "asset_ce9bab045edb28f5", "url": "/assets/print-detail/scenes-wide-20261201/tablet-book.webp", "alt": "Print・平板與書本", "kind": "image", "profile": "product-media", "page": "/products/print"},
  ...Object.values(friendsImages).map(image => ({...image, kind: 'image' as const, profile: 'public-content', page: '/products/friends'})),
];

export const reviewMediaDefaults: Record<string, MediaSlot> = Object.fromEntries(
  slots.map(({id, url, alt, kind, profile}) => [id, {url, alt, kind, profile, assetId: null}]),
);

export const reviewMediaFields = slots.flatMap(({id, url, alt, kind, profile, page}): (ContentField & {optionalGroup: string})[] => {
  const group = `media.${id}`;
  const base = {pages: [page], optionalGroup: group, owner: 'snapshot' as const, mediaPurpose: kind, adminOnly: false, editable: false, maxLength: null, icuSignature: null};
  return [
    {...base, path: group, type: 'object'},
    {...base, path: `${group}.assetId`, type: 'assetId', editable: true},
    {...base, path: `${group}.url`, type: 'string', maxLength: 2000, initialValue: url},
    {...base, path: `${group}.alt`, type: 'string', maxLength: 2000, initialValue: alt, editable: true},
    {...base, path: `${group}.kind`, type: 'string', fixedValue: kind},
    {...base, path: `${group}.profile`, type: 'string', fixedValue: profile},
  ];
});
