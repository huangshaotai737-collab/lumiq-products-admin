begin;

-- Additive definitions preserve previously saved media, drafts and releases.
insert into private.media_profiles (usage_key, policy) values
  ('asset_341ef7b702c55829', '{"kind": "image", "profile": "product-media", "legacyUrl": "/assets/ola-scenes-20261124/family-v2.webp", "mimes": ["image/jpeg", "image/png", "image/webp", "video/mp4", "video/webm"], "companions": [], "complex": false, "flexible": true}'::jsonb),
  ('asset_62e4def76bb22b68', '{"kind": "image", "profile": "product-media", "legacyUrl": "/assets/ola-scenes-20261124/conversation-v2.webp", "mimes": ["image/jpeg", "image/png", "image/webp", "video/mp4", "video/webm"], "companions": [], "complex": false, "flexible": true}'::jsonb),
  ('asset_d43acc9c69990a25', '{"kind": "image", "profile": "product-media", "legacyUrl": "/assets/ola-scenes-20261124/work-v2.webp", "mimes": ["image/jpeg", "image/png", "image/webp", "video/mp4", "video/webm"], "companions": [], "complex": false, "flexible": true}'::jsonb),
  ('asset_0254cba4e56b1334', '{"kind": "image", "profile": "product-media", "legacyUrl": "/assets/ola-scenes-20261124/reading-v2.webp", "mimes": ["image/jpeg", "image/png", "image/webp", "video/mp4", "video/webm"], "companions": [], "complex": false, "flexible": true}'::jsonb),
  ('asset_d5013e20783f6a2b', '{"kind": "image", "profile": "product-media", "legacyUrl": "/assets/print-detail/scenes-wide-20261201/solo-reading.webp", "mimes": ["image/jpeg", "image/png", "image/webp", "video/mp4", "video/webm"], "companions": [], "complex": false, "flexible": true}'::jsonb),
  ('asset_756634a1be11f056', '{"kind": "image", "profile": "product-media", "legacyUrl": "/assets/print-detail/scenes-wide-20261201/bookshelf.webp", "mimes": ["image/jpeg", "image/png", "image/webp", "video/mp4", "video/webm"], "companions": [], "complex": false, "flexible": true}'::jsonb),
  ('asset_d45bfe2a37d1e2e5', '{"kind": "image", "profile": "product-media", "legacyUrl": "/assets/print-detail/scenes-wide-20261201/table-reading.webp", "mimes": ["image/jpeg", "image/png", "image/webp", "video/mp4", "video/webm"], "companions": [], "complex": false, "flexible": true}'::jsonb),
  ('asset_ce9bab045edb28f5', '{"kind": "image", "profile": "product-media", "legacyUrl": "/assets/print-detail/scenes-wide-20261201/tablet-book.webp", "mimes": ["image/jpeg", "image/png", "image/webp", "video/mp4", "video/webm"], "companions": [], "complex": false, "flexible": true}'::jsonb)
on conflict (usage_key) do update set policy = excluded.policy
where private.media_profiles.policy is distinct from excluded.policy;

-- The flexible-media migration replaced the two Tablet policies, dropping
-- their original URLs. Retain only the matching historical URL per slot.
update private.media_profiles as profile
set policy = jsonb_set(profile.policy, '{additionalLegacyUrls}',
    coalesce(profile.policy->'additionalLegacyUrls', '[]'::jsonb) || jsonb_build_array(legacy.url))
from (values
  ('asset_27bcf70b57b916d5', '/assets/tablet-detail/generated/tablet-passive-screen-time-v2.png'),
  ('asset_4f5fb66ba7dc95fe', '/assets/tablet-detail/generated/tablet-active-story-time-back-muted-20261001.png')
) as legacy(usage_key, url)
where profile.usage_key = legacy.usage_key
  and not coalesce((profile.policy->'additionalLegacyUrls') ? legacy.url, false);

do $$
begin
  update private.content_validation_policy set active_version = 'site-editor-v7-20261212'
    where singleton and active_version in ('site-editor-v6-20261207', 'site-editor-v7-20261212');
  if not found then raise exception 'Unexpected content validation policy'; end if;
end $$;
commit;
