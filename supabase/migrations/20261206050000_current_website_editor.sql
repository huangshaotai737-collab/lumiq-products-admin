begin;

-- Register the new website positions without changing stored drafts, uploads or releases.
insert into private.media_profiles (usage_key, policy) values
  ('asset_7f3006d2b59646e4', '{"kind": "video", "profile": "film", "legacyUrl": "/assets/story/review-20261205/brand-film.mp4", "mimes": ["video/mp4"], "companions": ["asset_20b2ef3c8c8e8f76"], "complex": false, "width": 1280, "height": 720, "codec": "h264", "duration": null, "alpha": false, "frameRate": 25}'::jsonb),
  ('asset_20b2ef3c8c8e8f76', '{"kind": "image", "profile": "public-content", "legacyUrl": "/assets/story/review-20261205/brand-film-poster.jpg", "mimes": ["image/jpeg", "image/png", "image/webp"], "companions": ["asset_7f3006d2b59646e4"], "complex": false, "width": 1280, "height": 720}'::jsonb),
  ('asset_4e4f560cd6d688c9', '{"kind": "image", "profile": "public-content", "legacyUrl": "/assets/companions-20261205/lumi.webp", "mimes": ["image/jpeg", "image/png", "image/webp"], "companions": [], "complex": false, "width": 425, "height": 313}'::jsonb),
  ('asset_39f25a5448ddf332', '{"kind": "image", "profile": "public-content", "legacyUrl": "/assets/companions-20261205/nini.webp", "mimes": ["image/jpeg", "image/png", "image/webp"], "companions": [], "complex": false, "width": 441, "height": 318}'::jsonb),
  ('asset_4d61fd09bdddf461', '{"kind": "image", "profile": "public-content", "legacyUrl": "/assets/companions-20261205/nana.webp", "mimes": ["image/jpeg", "image/png", "image/webp"], "companions": [], "complex": false, "width": 425, "height": 275}'::jsonb),
  ('asset_56d0c629dda0ca58', '{"kind": "image", "profile": "public-content", "legacyUrl": "/assets/companions-20261205/kabi.webp", "mimes": ["image/jpeg", "image/png", "image/webp"], "companions": [], "complex": false, "width": 441, "height": 275}'::jsonb),
  ('asset_fddc63767cb96f05', '{"kind": "image", "profile": "public-content", "legacyUrl": "/assets/companions-20261205/brave.webp", "mimes": ["image/jpeg", "image/png", "image/webp"], "companions": [], "complex": false, "width": 425, "height": 250}'::jsonb),
  ('asset_72ac882089c17930', '{"kind": "image", "profile": "public-content", "legacyUrl": "/assets/companions-20261205/bobo.webp", "mimes": ["image/jpeg", "image/png", "image/webp"], "companions": [], "complex": false, "width": 441, "height": 250}'::jsonb),
  ('asset_a77327ac26c53644', '{"kind": "image", "profile": "public-content", "legacyUrl": "/assets/companions-20261205/world.webp", "mimes": ["image/jpeg", "image/png", "image/webp"], "companions": [], "complex": false, "width": 1672, "height": 941}'::jsonb),
  ('asset_764fa06a2b8a0b61', '{"kind": "image", "profile": "public-content", "legacyUrl": "/assets/companions-20261205/feed.webp", "mimes": ["image/jpeg", "image/png", "image/webp"], "companions": [], "complex": false, "width": 784, "height": 1536}'::jsonb),
  ('asset_9c8bf962b5820dd6', '{"kind": "image", "profile": "public-content", "legacyUrl": "/assets/companions-20261205/home.webp", "mimes": ["image/jpeg", "image/png", "image/webp"], "companions": [], "complex": false, "width": 784, "height": 1536}'::jsonb),
  ('asset_dc74de51f93e7c9c', '{"kind": "image", "profile": "public-content", "legacyUrl": "/assets/companions-20261205/ball.webp", "mimes": ["image/jpeg", "image/png", "image/webp"], "companions": [], "complex": false, "width": 784, "height": 1536}'::jsonb),
  ('asset_c5a9722885a0dab1', '{"kind": "image", "profile": "public-content", "legacyUrl": "/assets/companions-20261205/bubble.webp", "mimes": ["image/jpeg", "image/png", "image/webp"], "companions": [], "complex": false, "width": 784, "height": 1536}'::jsonb),
  ('asset_37cb8adaa666e61b', '{"kind": "image", "profile": "public-content", "legacyUrl": "/assets/companions-20261205/hide-found.webp", "mimes": ["image/jpeg", "image/png", "image/webp"], "companions": [], "complex": false, "width": 784, "height": 1536}'::jsonb),
  ('asset_925ea39d1e6b85eb', '{"kind": "image", "profile": "public-content", "legacyUrl": "/assets/companions-20261205/decorate.webp", "mimes": ["image/jpeg", "image/png", "image/webp"], "companions": [], "complex": false, "width": 784, "height": 1536}'::jsonb),
  ('asset_4f2c1ba182903796', '{"kind": "image", "profile": "public-content", "legacyUrl": "/assets/companions-20261205/hide.webp", "mimes": ["image/jpeg", "image/png", "image/webp"], "companions": [], "complex": false, "width": 784, "height": 1536}'::jsonb),
  ('asset_52be106302fc9ab4', '{"kind": "image", "profile": "public-content", "legacyUrl": "/assets/companions-20261205/friends-product.webp", "mimes": ["image/jpeg", "image/png", "image/webp"], "companions": [], "complex": false, "width": 1056, "height": 1101}'::jsonb)
on conflict (usage_key) do update set policy = excluded.policy
where private.media_profiles.policy is distinct from excluded.policy;

-- Only the backend validating the current field inventory may publish.
do $$
begin
  update private.content_validation_policy
    set active_version = 'site-editor-v5-20261206'
    where singleton and active_version in ('brand-content-v4-20261021', 'site-editor-v5-20261206');
  if not found then raise exception 'Unexpected content validation policy'; end if;
  delete from private.content_validation_receipts where policy_version <> 'site-editor-v5-20261206';
end $$;

commit;
