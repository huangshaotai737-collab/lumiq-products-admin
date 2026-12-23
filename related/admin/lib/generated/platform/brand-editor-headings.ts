// Generated from contracts/ by scripts/sync-platform-contracts.mjs. Do not edit.
import type {MessageTree} from './content';
import type {Locale} from './core';

export const brandMembersMessages = {
  en: {title: 'Your account'},
  'zh-hant': {title: '您的帳號'},
  ja: {title: 'アカウント'},
};

// These established CMS fields still identify the two lines of each product heading.
// Upgrade just their historical defaults, retaining each separately edited line.
const productHeadings = {
  en: {
    Pal: {titleBefore: ['Holographic', 'Holographic AI'], titleEm: ['Companion', 'companionship.']},
    Book: {titleBefore: ['Your Child,', 'Your child,'], titleEm: ['The Hero', 'the story’s star.']},
  },
  'zh-hant': {
    Pal: {titleBefore: ['全息', '全息 AI'], titleEm: ['陪伴裝置', '陪伴裝置。']},
    Book: {titleBefore: ['你的孩子，', '你的孩子，'], titleEm: ['故事主角', '故事主角。']},
  },
  ja: {
    Pal: {titleBefore: ['ホログラフィック', 'ホログラム AI'], titleEm: ['コンパニオン', 'いつもそばに。']},
    Book: {titleBefore: ['お子さまが、', 'お子さまが、'], titleEm: ['物語の主人公に', '物語の主人公に。']},
  },
} as const;

export function withCurrentProductHeadings(messages: MessageTree, locale: Locale): MessageTree {
  const output = {...messages};
  for (const namespace of ['Pal', 'Book'] as const) {
    const existing = messages[namespace];
    if (typeof existing !== 'object' || !existing) continue;
    const updated = {...existing};
    for (const key of ['titleBefore', 'titleEm'] as const) {
      const [previous, current] = productHeadings[locale][namespace][key];
      if (updated[key] === previous) updated[key] = current;
    }
    output[namespace] = updated;
  }
  return output;
}

const olaTaglines: Record<Locale, [string, string]> = {
  'zh-hant': ['讓陪伴，', '有了真實的模樣'],
  en: ['Companionship', 'you can see'],
  ja: ['目の前にいる、', 'あなたのパートナー'],
};

// Only migrate an intact former default. A custom line or an intentional blank
// belongs to the editor, including in drafts created before the new heading.
export function withOlaTagline(messages: MessageTree, locale: Locale): MessageTree {
  const heading = messages.Pal;
  if (!heading || typeof heading !== 'object') return messages;
  const previous = productHeadings[locale].Pal;
  const matches = [0, 1].some(index =>
    heading.titleBefore === previous.titleBefore[index] && heading.titleEm === previous.titleEm[index]);
  if (!matches) return messages;
  const [titleBefore, titleEm] = olaTaglines[locale];
  return {...messages, Pal: {...heading, titleBefore, titleEm}};
}
