export function savedPreviewHref(id: string, locale: string, page: string, hash: string) {
  const query = new URLSearchParams({view: 'saved', locale, page});
  if (hash) query.set('section', hash);
  return `/content/${encodeURIComponent(id)}?${query}`;
}
