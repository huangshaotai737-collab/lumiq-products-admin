'use client';
import {useEffect,useMemo,useRef,useState} from 'react';
import type {ContentSnapshot} from '@/lib/generated/platform/content';
import {acceptsCanvasMessage,canvasFields,canvasMediaType,isVisualPage,readCanvasSelection,visualPages,type CanvasField} from '@/lib/generated/platform/visual-editor';
import {pageLabel} from './editor-labels';
import {savedPreviewHref} from './saved-preview';
type Props={draftId:string;initialChannel:string;fields:CanvasField[];savedOnly?:boolean;snapshot:ContentSnapshot;websiteOrigin:string|null|undefined;page:string;locale:string;hash:string;busy:boolean;device:'desktop'|'tablet'|'mobile';mode:'edit'|'browse';onDevice:(device:'desktop'|'tablet'|'mobile')=>void;onMode?:(mode:'edit'|'browse')=>void;onPage:(page:string,hash?:string)=>void;onLocale:(locale:string)=>void;onPlacement?:(path:string,value:{x:number;y:number;scale:number})=>void;onSelect?:(paths:string[])=>void};
const devices={desktop:{width:1440,height:900,label:'電腦'},tablet:{width:820,height:1040,label:'平板'},mobile:{width:390,height:844,label:'手機'}};
type AppliedPreview={snapshot:ContentSnapshot;mode:string;hash:string;channel:string;revision:number};
export default function VisualPreview({draftId,initialChannel,fields,savedOnly=false,snapshot,websiteOrigin,page,locale,hash,busy,device,mode,onDevice,onMode,onPage,onLocale,onSelect,onPlacement}:Props){
 const [channel,setChannel]=useState(initialChannel),[connection,setConnection]=useState(0),[applied,setApplied]=useState<AppliedPreview|null>(null),[timedOut,setTimedOut]=useState(false);
 const [note,setNote]=useState('正在連接員工預覽…'),[available,setAvailable]=useState(900);
 const frame=useRef<HTMLIFrameElement>(null),stage=useRef<HTMLDivElement>(null),revision=useRef(0);
 const sent=useRef<AppliedPreview|null>(null);
 const delivered = useRef(new Set<string>());
 const [mediaError,setMediaError] = useState(false);
 const pageFields=useMemo(()=>canvasFields(fields,locale,page).map(({path,pages,type,mediaPurpose})=>({path,pages,type,mediaPurpose})),[fields,locale,page]);
 const assetIds=useMemo(()=>{
  const ids=new Set<string>();
  for(const field of pageFields){
   if(field.type!=='assetId')continue;
   const slot=applied?.snapshot.media[field.path.split('.')[1]];
   if(slot?.assetId&&!slot.hidden)ids.add(slot.assetId);
  }
  return [...ids].sort().join(',');
 },[applied,pageFields]);
 const effectiveMode=busy?'edit':mode;
 const connected=applied?.snapshot===snapshot&&applied.mode===effectiveMode&&applied.hash===hash&&applied.channel===channel;
 const placement=useRef(onPlacement);
 const selection=useRef(onSelect),navigation=useRef(onPage),language=useRef(onLocale);
 const reload=()=>{onSelect?.([]);sent.current=null;setChannel(crypto.randomUUID());setConnection(0);setApplied(null);setTimedOut(false);setNote('正在連接員工預覽…');};
 useEffect(()=>{placement.current=onPlacement;selection.current=onSelect;navigation.current=onPage;language.current=onLocale;},[onPlacement,onSelect,onPage,onLocale]);
 useEffect(()=>{
  const element=stage.current;if(!element)return;
 const observer=new ResizeObserver(([entry])=>setAvailable(Math.max(200,entry.contentRect.width-32)));observer.observe(element);return()=>observer.disconnect();
 },[]);
 useEffect(()=>{
  if(!channel||!websiteOrigin)return;
  const receive=(event:MessageEvent)=>{
   if(!acceptsCanvasMessage(event,websiteOrigin,frame.current?.contentWindow,channel))return;
   const message=event.data;
   if(message.type==='lumiq.visual.ready'){selection.current?.([]);delivered.current.clear();setMediaError(false);sent.current=null;setApplied(null);setConnection(value=>value+1);setTimedOut(false);setNote('正在同步預覽和操作模式…');}
   if(message.type==='lumiq.visual.applied'&&sent.current&&message.revision===sent.current.revision){setApplied(sent.current);setTimedOut(false);setNote(savedOnly?'已連接 · 已保存的草稿':'已連接 · 修改只在預覽中展示');}
   if(message.type==='lumiq.visual.placement' && !savedOnly && sent.current?.mode==='edit' && message.revision===sent.current.revision && message.page===page && message.locale===locale && pageFields.some(f=>f.path===message.path && f.type==='assetId')){
    const v=message.value;
    if(v && [v.x,v.y,v.scale].every(n=>typeof n==='number'&&Number.isFinite(n)) && Math.abs(v.x)<=100 && Math.abs(v.y)<=100 && v.scale>=.2 && v.scale<=3)placement.current?.(message.path.replace(/\.assetId$/,'.placement'),v);
   }
   const paths=readCanvasSelection(message,page,locale,sent.current);
   if(message.type==='lumiq.visual.select'){
    selection.current?.(paths ?? []);
    setNote(paths === null ? '預覽內容已更新，請重新選取。' : paths.length ? '已連接 · 修改只在預覽中展示' : '此處無可選欄位，可在下方「全部內容與更多設置」中查看。');
   }
   if(message.type==='lumiq.visual.navigate'&&isVisualPage(message.page)){if(['en','zh-hant','ja'].includes(message.locale))language.current(message.locale);navigation.current(message.page,typeof message.hash==='string'?message.hash:'');}
   if(message.type==='lumiq.visual.status'&&typeof message.message==='string')setNote(message.message.slice(0,200));
  };
  window.addEventListener('message',receive);
  return()=>window.removeEventListener('message',receive);
 },[channel,websiteOrigin,page,locale,savedOnly,pageFields]);
 useEffect(()=>{
  if(connected||!websiteOrigin||!channel)return;
  const timeout=setTimeout(()=>setTimedOut(true),8000);
  return()=>clearTimeout(timeout);
 },[channel,websiteOrigin,connected]);
 useEffect(()=>{
  if(!connection||!websiteOrigin||!channel)return;
  const pending={channel,revision:++revision.current,snapshot,mode:busy?'edit':mode,hash};sent.current=pending;
  const timeout=setTimeout(()=>frame.current?.contentWindow?.postMessage({type:'lumiq.visual.update',...pending,fields:pageFields,canPlace:!savedOnly&&!busy},websiteOrigin),80);
  return()=>clearTimeout(timeout);
 },[snapshot,mode,connection,websiteOrigin,channel,busy,hash,pageFields,savedOnly]);
 useEffect(()=>{
  if(!connection||!websiteOrigin)return;
  const controller=new AbortController();
  const target=frame.current?.contentWindow;
  const currentIds=assetIds?assetIds.split(','):[];
  for(const id of delivered.current)if(!currentIds.includes(id))delivered.current.delete(id);
  // Read private bytes with the admin session. The iframe receives neither cookies nor a storage credential.
  async function transfer(){
   let failed=false;
   for(const assetId of currentIds){
    if(delivered.current.has(assetId))continue;
    try{
     const response=await fetch(`/api/media/preview?assetId=${encodeURIComponent(assetId)}`,{cache:'no-store',credentials:'same-origin',signal:controller.signal});
     if(!response.ok)throw Error();
     const blob=await response.blob();
     if(!canvasMediaType(blob.type))throw Error();
     if(controller.signal.aborted)return;
     target?.postMessage({type:'lumiq.visual.asset',channel,assetId,blob},websiteOrigin!);
     delivered.current.add(assetId);
    }catch{if(controller.signal.aborted)return;failed=true;}
   }
   if(!controller.signal.aborted)setMediaError(failed);
  }
  void transfer();
  return()=>controller.abort();
 },[assetIds,connection,channel,websiteOrigin]);
 const size=devices[device],scale=Math.min(1,available/size.width);
 const url=websiteOrigin&&channel?`${websiteOrigin}/${locale}/editor-canvas?page=${encodeURIComponent(page)}&channel=${channel}`:'';
 const savedPreviewUrl=savedPreviewHref(draftId,locale,page,hash);
 return <section className="visual-browser" aria-label="官網實時預覽">
  <div className="visual-browser-toolbar">
   <div className="visual-context"><label>預覽頁面<select aria-label="預覽頁面" value={page} disabled={busy} onChange={e=>onPage(e.target.value)}>{visualPages.map(p=><option key={p} value={p}>{pageLabel(p)}</option>)}</select></label>
    <label>預覽語言<select aria-label="預覽語言" value={locale} disabled={busy} onChange={e=>onLocale(e.target.value)}><option value="en">英文</option><option value="zh-hant">繁體中文</option><option value="ja">日文</option></select></label></div>
   <div className="visual-device-tabs" aria-label="預覽設備">{Object.entries(devices).map(([key,value])=><button key={key} type="button" aria-pressed={device===key} onClick={()=>onDevice(key as keyof typeof devices)}>{value.label}</button>)}</div>
   {onMode&&<div className="visual-mode-tabs"><button type="button" disabled={busy} aria-pressed={mode==='edit'} onClick={()=>onMode('edit')}>點選編輯</button><button type="button" disabled={busy} aria-pressed={mode==='browse'} onClick={()=>onMode('browse')}>瀏覽交互</button></div>}
   {page==='/' && onSelect && mode==='edit' && !savedOnly && <button type="button" disabled={busy || !connected} onClick={()=>onSelect(['media.asset_a4b2063e90484449.assetId'])}>首頁開場影片</button>}
   <button type="button" onClick={reload} disabled={busy}>重新載入</button><button type="button" onClick={()=>stage.current?.requestFullscreen?.().catch(()=>setNote('當前瀏覽器不支持全屏，可使用設備切換查看。'))}>全屏</button>
  </div>
  <div className="visual-address"><span aria-hidden>● ● ●</span><span>{pageLabel(page)} · {locale} · {size.width} × {size.height}</span><small>員工私有預覽</small></div>
  <div className="visual-stage" ref={stage}>
   {url?<div className="visual-frame-wrap" style={{width:size.width*scale,height:size.height*scale}}><iframe key={channel} ref={frame} title="官網內容實時預覽" src={url} width={size.width} height={size.height} style={{width:size.width,height:size.height,transform:`scale(${scale})`}} sandbox="allow-scripts allow-same-origin" referrerPolicy="same-origin"/></div>:<div className="visual-connection">{websiteOrigin?'正在準備預覽…':'尚未配置官網預覽地址。下方仍可編輯和保存原有內容。'}</div>}
   {(busy||(url&&!connected))&&<div className="visual-busy">{busy?'正在處理草稿，請稍候…':timedOut?<div className="visual-connection-card" role="status"><h3>官網預覽連線逾時</h3><p>請重新載入預覽。如果仍無法連線，請管理員確認官網與後臺的預覽網址。</p><div><button type="button" onClick={reload}>重新載入預覽</button>{!savedOnly&&<a href={savedPreviewUrl} target="_blank" rel="noopener noreferrer">獨立窗口預覽已保存草稿</a>}</div>{!savedOnly&&<small>你可以繼續編輯和保存目前的修改。</small>}</div>:'正在連接官網預覽…'}</div>}
  </div>
  <div className="visual-browser-status"><span className={connected?'visual-connected':''}>{note}</span><small>{mode==='edit'?'點選素材後拖動位置；拖右下角等比縮放':'可以瀏覽頁面和輪播，業務提交已關閉'}</small></div>
  {mediaError&&<p role="status">部分草稿素材載入失敗，請重新載入預覽。</p>}
 </section>;
}
