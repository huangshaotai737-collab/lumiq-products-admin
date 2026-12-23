import {describe,it,expect} from 'vitest';
import {validateDraft} from './schema';
import {currentSnapshot} from './current-snapshot';

describe('media placement and format roundtrip',()=>{
 const id='asset_ffdf5cbbf1ff2d17';
 it('preserves responsive position, uniform scale and image format when saving a video slot',()=>{
  const draft=structuredClone(currentSnapshot);
  draft.media[id]={...draft.media[id],displayKind:'image',placement:{x:-12,y:5,scale:.8}};
  const result=validateDraft(draft);
  expect(result.ok).toBe(true);
  if(result.ok){expect(result.snapshot.media[id]).toMatchObject({kind:'video',displayKind:'image',placement:{x:-12,y:5,scale:.8}});expect(validateDraft(result.snapshot).ok).toBe(true);}
 });
 it.each([{x:101,y:0,scale:1},{x:0,y:0,scale:0},{x:0,y:NaN,scale:1},{x:0,y:0,scale:1,scaleY:2},null,'10%'])('rejects invalid or nonuniform placement %j',placement=>{
  const draft=structuredClone(currentSnapshot);Object.assign(draft.media[id],{placement});expect(validateDraft(draft).ok).toBe(false);
 });
 it('rejects arbitrary formats',()=>{
  const draft=structuredClone(currentSnapshot);Object.assign(draft.media[id],{displayKind:'html'});expect(validateDraft(draft).ok).toBe(false);
 });
});
