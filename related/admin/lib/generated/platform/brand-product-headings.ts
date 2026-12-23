// Generated from contracts/ by scripts/sync-platform-contracts.mjs. Do not edit.
import type {Locale} from './core';
import type {MessageTree} from './content';
import {brandTabletMessages} from './brand-tablet';

const previous = {
  en: {
    tablet: 'Read the story. Shape what happens next.', before: 'A Tablet Built for', emphasis: 'Wonder',
    olaGo: 'A little companion for the road.', included: ['Included with every Lumiq Ola', 'Included with every LumiqOla'],
  },
  'zh-hant': {
    tablet: '讀進故事，決定接下來的發展。', before: '為驚奇而生的', emphasis: '平板',
    olaGo: '一路同行的小夥伴。', included: ['隨每台 Lumiq Ola 提供', '隨每台 LumiqOla 提供'],
  },
  ja: {
    tablet: '物語を読もう。その先を選ぼう。', before: '驚きのために作られた', emphasis: 'タブレット',
    olaGo: '外出にも、小さなコンパニオンを。', included: ['Lumiq Ola に付属予定', 'LumiqOla に付属'],
  },
};

const olaGoHeadings = {
  en: 'Your companion,\non the go.',
  'zh-hant': '把陪伴，\n帶在身邊。',
  ja: 'いつもの仲間を、\nそばに。',
};

/** Called on the display/editor copy. Only known former defaults move forward.
 * Tablet drafts predating the single heading may have edits in either line. */
export function withProductHeadings(locale:Locale, messages:MessageTree, saved:MessageTree):MessageTree {
  const old = previous[locale];
  const brand = messages.BrandTablet as MessageTree;
  const hero = brand.hero as MessageTree;
  const tablet = messages.Tablet as MessageTree;
  const olaGo = messages.OlaGo as MessageTree;
  let title = hero.title;
  if (!Object.hasOwn(saved, 'BrandTablet') || (!Object.hasOwn(saved, 'BrandTabletDetail') && title === old.tablet)) {
    const before = tablet.titleBefore as string;
    const emphasis = tablet.titleEm as string;
    title = before !== old.before || emphasis !== old.emphasis
      ? [before, emphasis].filter(Boolean).join('\n')
      : (brandTabletMessages[locale].hero as MessageTree).title;
  }
  const hasSavedOlaGoDetail = Object.hasOwn(saved, 'BrandOlaGoDetail');
  return {...messages,
    BrandTablet: {...brand, hero: {...hero, title}},
    OlaGo: {...olaGo, title: !hasSavedOlaGoDetail && olaGo.title === old.olaGo ? olaGoHeadings[locale] : olaGo.title},
    BrandOlaGoDetail: !hasSavedOlaGoDetail && !old.included.includes(olaGo.included as string)
      ? {...messages.BrandOlaGoDetail as MessageTree, included: olaGo.included}
      : messages.BrandOlaGoDetail,
  };
}
