'use client';
import {useState} from 'react';
import type {ContentSnapshot} from '@/lib/generated/platform/content';
import type {CanvasField} from '@/lib/generated/platform/visual-editor';
import VisualPreview from './VisualPreview';

export default function SavedDraftPreview({id,initialChannel,snapshot,fields,websiteOrigin,initialPage,initialLocale,initialHash}: {
  id:string; initialChannel:string; snapshot:ContentSnapshot; fields:CanvasField[]; websiteOrigin:string|null;
  initialPage:string; initialLocale:string; initialHash:string;
}) {
  const [page,setPage]=useState(initialPage);
  const [locale,setLocale]=useState(initialLocale);
  const [hash,setHash]=useState(initialHash);
  const [device,setDevice]=useState<'desktop'|'tablet'|'mobile'>('desktop');
  return <VisualPreview key={`${locale}:${page}`} savedOnly draftId={id} initialChannel={initialChannel}
    snapshot={snapshot} fields={fields} websiteOrigin={websiteOrigin} page={page} locale={locale} hash={hash}
    busy={false} mode="browse" device={device} onDevice={setDevice}
    onPage={(next,anchor='')=>{setPage(next);setHash(anchor);}} onLocale={setLocale}/>;
}
