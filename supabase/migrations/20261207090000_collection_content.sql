begin;

-- Add homepage and product media positions without modifying drafts or releases.
insert into private.media_profiles (usage_key, policy) values
  ('asset_ae08e0897f0650ee', '{"kind": "image", "profile": "public-content", "legacyUrl": "/assets/companions-20261205/six-friends.webp", "mimes": ["image/jpeg", "image/png", "image/webp"], "companions": [], "complex": false, "width": 411, "height": 276}'::jsonb),
  ('asset_e4920e7576b9422a', '{"kind": "image", "profile": "public-content", "legacyUrl": "/assets/home-collection-20261207/zh-hant-learn.webp", "mimes": ["image/jpeg", "image/png", "image/webp"], "companions": [], "complex": false, "width": 250, "height": 185}'::jsonb),
  ('asset_2b380b00604b28a0', '{"kind": "image", "profile": "public-content", "legacyUrl": "/assets/home-collection-20261207/zh-hant-connect.webp", "mimes": ["image/jpeg", "image/png", "image/webp"], "companions": [], "complex": false, "width": 242, "height": 185}'::jsonb),
  ('asset_9f1fc7e226616b34', '{"kind": "image", "profile": "public-content", "legacyUrl": "/assets/home-collection-20261207/zh-hant-care.webp", "mimes": ["image/jpeg", "image/png", "image/webp"], "companions": [], "complex": false, "width": 242, "height": 185}'::jsonb),
  ('asset_d9a7f0a96b417136', '{"kind": "image", "profile": "public-content", "legacyUrl": "/assets/home-collection-20261207/en-learn.webp", "mimes": ["image/jpeg", "image/png", "image/webp"], "companions": [], "complex": false, "width": 252, "height": 202}'::jsonb),
  ('asset_7fb02b53eec25a0f', '{"kind": "image", "profile": "public-content", "legacyUrl": "/assets/home-collection-20261207/en-connect.webp", "mimes": ["image/jpeg", "image/png", "image/webp"], "companions": [], "complex": false, "width": 251, "height": 202}'::jsonb),
  ('asset_91286ae3f192e3b0', '{"kind": "image", "profile": "public-content", "legacyUrl": "/assets/home-collection-20261207/en-care.webp", "mimes": ["image/jpeg", "image/png", "image/webp"], "companions": [], "complex": false, "width": 251, "height": 202}'::jsonb),
  ('asset_8fb48def13c748f1', '{"kind": "image", "profile": "public-content", "legacyUrl": "/assets/home-collection-20261207/ja-learn.webp", "mimes": ["image/jpeg", "image/png", "image/webp"], "companions": [], "complex": false, "width": 236, "height": 184}'::jsonb),
  ('asset_b61f8af3b7d34200', '{"kind": "image", "profile": "public-content", "legacyUrl": "/assets/home-collection-20261207/ja-connect.webp", "mimes": ["image/jpeg", "image/png", "image/webp"], "companions": [], "complex": false, "width": 239, "height": 184}'::jsonb),
  ('asset_8ff5c367534eb9b6', '{"kind": "image", "profile": "public-content", "legacyUrl": "/assets/home-collection-20261207/ja-care.webp", "mimes": ["image/jpeg", "image/png", "image/webp"], "companions": [], "complex": false, "width": 231, "height": 184}'::jsonb),
  ('asset_97a2d64f0d455ec5', '{"kind": "image", "profile": "public-content", "legacyUrl": "/assets/ola-detail/character-composite-20261202/character-gold.webp", "mimes": ["image/jpeg", "image/png", "image/webp"], "companions": [], "complex": false, "width": 300, "height": 400}'::jsonb),
  ('asset_1f66db15b93c020d', '{"kind": "image", "profile": "public-content", "legacyUrl": "/assets/ola-detail/character-composite-20261202/character-blue.webp", "mimes": ["image/jpeg", "image/png", "image/webp"], "companions": [], "complex": false, "width": 300, "height": 400}'::jsonb)
on conflict (usage_key) do update set policy = excluded.policy
where private.media_profiles.policy is distinct from excluded.policy;

-- Only the backend validating the current field inventory may publish.
do $$
begin
  update private.content_validation_policy
    set active_version = 'site-editor-v6-20261207'
    where singleton and active_version in ('site-editor-v5-20261206', 'site-editor-v6-20261207');
  if not found then raise exception 'Unexpected content validation policy'; end if;
  delete from private.content_validation_receipts where policy_version <> 'site-editor-v6-20261207';
end $$;

commit;
