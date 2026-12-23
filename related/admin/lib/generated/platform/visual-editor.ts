// Generated from contracts/ by scripts/sync-platform-contracts.mjs. Do not edit.
/** Shared, dependency-free protocol. No draft values or credentials belong in URLs. */
export type CanvasField = {path:string;pages:string[];type:string;mediaPurpose?:string|null};
export const visualPages = ['/', '/products', '/products/ola', '/products/ola-go', '/products/tablet', '/products/print', '/products/nest', '/products/friends', '/story', '/about', '/contact', '/plans', '/prelaunch', '/members', '/faq', '/legal/privacy', '/legal/terms', '/legal/cookies', '/legal/child-safety'] as const;
export type VisualPagePath = typeof visualPages[number];
export function isVisualPage(page: unknown): page is VisualPagePath {
 return typeof page === 'string' && (visualPages as readonly string[]).includes(page);
}
export const visualChannel = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
export function previewOrigin(input:unknown):string|null {
 if(typeof input!=='string')return null;
 try{const u=new URL(input);return ['https:','http:'].includes(u.protocol)&&u.pathname==='/'&&!u.username&&!u.password&&!u.search&&!u.hash?u.origin:null;}catch{return null;}
}
export function acceptsCanvasMessage(event:{origin:string;source:unknown;data:unknown},origin:string,source:unknown,channel:string):boolean {
 const data=event.data;
 return Boolean(source)&&visualChannel.test(channel)&&event.origin===origin&&event.source===source&&Boolean(data)&&typeof data==='object'&&
  (data as {channel?:unknown}).channel===channel&&['ready','applied','update','asset','select','navigate','status','focus','placement'].some(type=>(data as {type?:unknown}).type===`lumiq.visual.${type}`);
}
export function canvasMediaType(mime: string): boolean {
 return ['image/png','image/jpeg','image/webp','video/mp4','video/webm'].includes(mime);
}
/** Ignore selections from a different render or browsing mode, but deliver an explicit deselection. */
export function readCanvasSelection(data: {type?: unknown; page?: unknown; locale?: unknown; revision?: unknown; paths?: unknown}, page: string, locale: string, sent: {revision: number; mode: string} | null): string[] | null {
 if (!sent || sent.mode !== 'edit' || data.type !== 'lumiq.visual.select' || data.page !== page || data.locale !== locale || data.revision !== sent.revision || !Array.isArray(data.paths)) return null;
 return data.paths.filter((path): path is string => typeof path === 'string').slice(0, 40);
}
export function canvasValue(snapshot:unknown,path:string):unknown {
 return path.split('.').reduce<unknown>((value,key)=>value&&typeof value==='object'&&Object.hasOwn(value,key)?(value as Record<string,unknown>)[key]:undefined,snapshot);
}
export function canvasFields<T extends CanvasField>(fields:readonly T[],locale:string,page:string):T[] {
 return fields.filter(field=>(!field.path.startsWith('messages.')||field.path.startsWith(`messages.${locale}.`))&&
  (!field.path.startsWith('settings.contactText.')||field.path.endsWith(`.${locale}`))&&
  field.pages.some(p=>p===page||p==='global/navigation'||p==='global/footer'));
}
export function normalizeCanvasText(value:string):string {
 return value.replace(/<\/?(?:strong|em|b|i|br|link)[^>]*>/g,' ').replace(/[。．]|(?<!\d)\.|\.(?!\d)/gu,' ').replace(/\s+/g,' ').trim();
}
function mediaPath(src:string):string {
 try{const url=new URL(src,'https://preview.invalid');return url.pathname==='/_next/image'?mediaPath(url.searchParams.get('url')||''):decodeURIComponent(url.pathname).replace('/api/content/preview-media/','/api/media/');}catch{return '';}
}
function mediaSlot(snapshot:unknown, field:CanvasField) {
 return canvasValue(snapshot,field.path.split('.').slice(0,2).join('.')) as {kind?:string;profile?:string}|undefined;
}

/** Backgrounds and unmarked video URLs are excluded from legacy image matching. */
export function backgroundField(snapshot:unknown, field:CanvasField):boolean {
 if (!field.path.startsWith('media.')) return false;
 const slot = mediaSlot(snapshot,field);
 return slot?.profile === 'background' || slot?.kind === 'video';
}

/** Markers are authoritative, including an empty marker on intentionally uneditable content.
 * Both applications enforce the same current page, locale and allowed field inventory. */
export function canvasSelectionPaths(fields:readonly CanvasField[],snapshot:unknown,locale:string,page:string,paths:readonly string[]):string[] {
 const allowed = new Map(canvasFields(fields,locale,page).map(field=>[field.path,field]));
 const selected = new Set<string>();
 for (const requested of paths) {
  const path = requested.replace(/^(products\.[^.]+\.price)(?:\.amount)?$/, '$1.kind').replace(/^(media\.[^.]+)\.url$/, '$1.assetId');
  const field = allowed.get(path);
  if (!field || canvasValue(snapshot,path) === undefined) continue;
  if (path.startsWith('media.') && mediaSlot(snapshot,field)?.profile === 'background') continue;
  selected.add(path);
 }
 return [...selected];
}

/** Unmarked legacy content uses exact values only. Ambiguities are offered to the editor. */
export function canvasCandidates(fields:readonly CanvasField[],snapshot:unknown,locale:string,page:string,target:{marker?:string;text?:string;textNodes?:readonly string[];src?:string}):string[] {
 if (target.marker !== undefined) return canvasSelectionPaths(fields,snapshot,locale,page,target.marker.split(/\s+/u));
 const relevant=canvasFields(fields,locale,page);
 if(target.src){
  const src=mediaPath(target.src);
  if(!src)return [];
  return relevant.filter(field=>{
   if(!field.path.startsWith('media.')||field.type!=='assetId')return false;
   if(backgroundField(snapshot,field))return false;
   return mediaPath(String(canvasValue(snapshot,field.path.replace(/\.assetId$/,'.url'))||''))===src;
  }).map(field=>field.path);
 }
 const match=(raw:string)=>{
  const text=normalizeCanvasText(raw);if(!text)return [];
  return relevant.filter(field=>field.type==='string'&&!field.path.startsWith('media.')&&!field.path.endsWith('.image')&&typeof canvasValue(snapshot,field.path)==='string'&&normalizeCanvasText(String(canvasValue(snapshot,field.path)))===text).map(field=>field.path);
 };
 const whole=match(target.text||'');
 return whole.length?whole:[...new Set((target.textNodes||[]).flatMap(match))];
}
