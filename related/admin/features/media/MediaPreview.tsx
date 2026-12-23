'use client';
import Image from 'next/image';
import { useState,useEffect } from 'react';

export function MediaPreview({ src, kind, title, thumbnail = false, poster, emptyLabel = '預覽暫不可用' }: { src: string | null; kind: string; title: string; thumbnail?: boolean; poster?: string; emptyLabel?: string }) {
  const [actualKind,setActualKind]=useState(kind==='auto'?'':kind);
  const [failed, setFailed] = useState(false);
  useEffect(()=>{if(kind!=='auto'||!src)return;const controller=new AbortController();fetch(src,{method:'HEAD',signal:controller.signal}).then(response=>{if(!response.ok)throw new Error();setActualKind(response.headers.get('content-type')?.startsWith('video/')?'video':'image');}).catch(error=>{if(error.name!=='AbortError')setFailed(true);});return()=>controller.abort();},[kind,src]);
  return <div className={`media-preview${thumbnail ? ' media-preview--thumbnail' : ''}`}>
    {!src || failed ? <span className="media-preview-unavailable">{emptyLabel}</span>
      : !actualKind ? <span>讀取素材…</span> : actualKind === 'video' ? <video src={thumbnail && poster ? undefined : src} poster={poster} controls={!thumbnail} muted playsInline preload={thumbnail ? 'none' : 'metadata'} aria-label={title} onError={() => setFailed(true)} />
      : <Image unoptimized src={src} width={640} height={420} alt={thumbnail ? '' : title} loading={thumbnail ? 'lazy' : 'eager'} onError={() => setFailed(true)} />}
    {thumbnail && actualKind === 'video' && <span className="media-video-label">▶ 影片</span>}
  </div>;
}
