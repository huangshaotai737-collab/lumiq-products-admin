import {describe, expect, it} from 'vitest';
import {archivedDraftCopy} from './ArchivedDraftCopy';
import {currentSnapshot} from './current-snapshot';
import seed from './initial-snapshot.json';
import type {ContentSnapshot, MessageTree} from '@/lib/generated/platform/content';

describe('retired editorial fields in saved drafts', () => {
  it('omits the original seed and the approved brand defaults', () => {
    expect(archivedDraftCopy(seed as ContentSnapshot)).toEqual([]);
    expect(archivedDraftCopy(currentSnapshot)).toEqual([]);
  });

  it('keeps custom discontinued paragraphs available, without repeating migrated headings', () => {
    const snapshot = structuredClone(currentSnapshot);
    const about = snapshot.messages['zh-hant'].About as MessageTree;
    about.title = '已沿用的標題';
    about.whyP1 = '舊稿中的 <strong>家庭故事</strong>。';
    expect(archivedDraftCopy(snapshot)).toEqual([{
      path: 'messages.zh-hant.About.whyP1', context: '關於我們 · 繁體中文', value: about.whyP1,
    }]);
  });
});
