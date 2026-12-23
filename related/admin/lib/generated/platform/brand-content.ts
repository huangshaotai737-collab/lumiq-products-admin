// Generated from contracts/ by scripts/sync-platform-contracts.mjs. Do not edit.
import {brandDiscoveryMessages, brandCatalogMessages, brandDetailNavigationMessages} from './brand-discovery';
import {withDiscoveryCopy} from './brand-discovery-upgrade';
import {brandSceneDetailsMessages} from './brand-scene-details';
import {brandPresentationMessages, brandPrintPresentationMessages} from './brand-presentation';
import type {ContentSnapshot, MessageTree} from './content';
import {brandFaqMessages, brandStoryFaqMessages} from './brand-faq';
import {brandTabletMessages} from './brand-tablet';
import {brandOrbMessages} from './brand-orb';
import {brandPlansMessages} from './brand-plans';
import {brandOlaGoMessages} from './brand-olago';
import {brandProductsMessages} from './brand-products';
import {brandContentReplacements} from './brand-replacements';
import {brandUpdateMessages} from './brand-update';
import {brandMediaDefaults} from './brand-media';
import {brandFooterMessages} from './brand-footer';
import {brandAboutMessages, brandAboutFilmMessages} from './brand-about';

import {brandPlansOverviewMessages} from './brand-plans-overview';
import {brandFriendsCardMessages} from './brand-friends-card';
import {brandFriendsMessages} from './brand-friends';
import {brandTabletDetailMessages} from './brand-tablet-detail';
import {brandTryoutMessages} from './brand-tryouts';
import {brandOlaGoDetailMessages} from './brand-olago-detail';
import {brandMembersMessages, withCurrentProductHeadings, withOlaTagline} from './brand-editor-headings';
import {withProductHeadings} from './brand-product-headings';
import type {Locale} from './core';

import {olaCopy, companionCopy, orbPageCopy, printFieldsByLocale, memberHeadings} from './brand-quick-edit';

function brandMessages(locale: Locale) {
  return {
    BrandOlaPage: olaCopy[locale], BrandCompanion: companionCopy[locale],
    BrandOrbPage: orbPageCopy[locale], BrandPrintPage: printFieldsByLocale[locale], BrandMemberHeadings: memberHeadings[locale],
    BrandAbout: brandAboutMessages[locale], BrandAboutFilm: brandAboutFilmMessages[locale], BrandSceneDetails: brandSceneDetailsMessages[locale],
    BrandPrintPresentation: brandPrintPresentationMessages[locale], BrandPresentation: brandPresentationMessages[locale],
    BrandFaq: brandFaqMessages[locale], BrandStoryFaq: brandStoryFaqMessages[locale], BrandTablet: brandTabletMessages[locale],
    BrandOrb: brandOrbMessages[locale], BrandPlans: brandPlansMessages[locale], BrandOlaGo: brandOlaGoMessages[locale],
    BrandProducts: brandProductsMessages[locale], BrandUpdate: brandUpdateMessages[locale], BrandFooter: brandFooterMessages[locale],
    BrandPlansOverview: brandPlansOverviewMessages[locale], BrandFriends: brandFriendsMessages[locale],
    BrandFriendsCard: brandFriendsCardMessages[locale],
    BrandTabletDetail: brandTabletDetailMessages[locale], BrandOlaGoDetail: brandOlaGoDetailMessages[locale],
    BrandMembers: brandMembersMessages[locale], BrandDiscovery: brandDiscoveryMessages[locale],
    BrandTryout: brandTryoutMessages[locale], BrandCatalog: brandCatalogMessages[locale], BrandDetailNavigation: brandDetailNavigationMessages[locale],
  };
}

export const brandContentMessages = {en: brandMessages('en'), 'zh-hant': brandMessages('zh-hant'), ja: brandMessages('ja')};

// Saved leaves, including empty strings, take precedence. Clone only the default
// branches we populate so legacy mappings cannot mutate either input.
function fillDefaults(defaults: MessageTree, saved: MessageTree): MessageTree {
  const result = {...saved};
  for (const [key, fallback] of Object.entries(defaults)) {
    const value = saved[key];
    if (typeof fallback === 'object') result[key] = fillDefaults(fallback, typeof value === 'object' ? value : {});
    else if (!Object.hasOwn(saved, key)) result[key] = fallback;
  }
  return result;
}

/** Renderer/editor defaults plus exact migrations of superseded pricing copy.
 * Never mutates the input or a historical release in storage. */
export function withBrandContent(snapshot:ContentSnapshot):ContentSnapshot {
  const messages={...snapshot.messages};
  for(const locale of ['en','zh-hant','ja'] as const) {
    messages[locale] = fillDefaults(brandContentMessages[locale], snapshot.messages[locale]);
  }
  // Older snapshots stored the former heading while the page displayed a two-line revision.
  // Only upgrade the exact old default, leaving edits and explicit blanks untouched.
  if (!Object.hasOwn(snapshot.messages['zh-hant'], 'BrandOrbPage')) {
    const orb = messages['zh-hant'].BrandOrb as MessageTree;
    const finishes = orb.finishes as MessageTree;
    if (finishes.title === '找到適合你家空間的配色') {
      finishes.title = (brandOrbMessages['zh-hant'].finishes as MessageTree).title;
    }
  }
  // The brand confirmed Orb's suggested price on 2026-12-06. Upgrade only the
  // former pending value; retain separately edited prices and stored releases.
  const products = snapshot.products.nest.price.kind === 'pending' && !Object.values(snapshot.messages).some(language => language.BrandPlansOverview)
    ? {...snapshot.products, nest: {...snapshot.products.nest, price: {kind: 'usd' as const, amount: 289}}}
    : snapshot.products;
  const settings = snapshot.settings.siteUrl === 'https://lumiqstudio.com' && !Object.values(snapshot.messages).some(language => language.BrandDiscovery)
    ? {...snapshot.settings, siteUrl: 'https://www.lumiq.studio'}
    : snapshot.settings;
  const result={...snapshot,settings,products,messages,media:{...structuredClone(brandMediaDefaults),...snapshot.media}};
  for(const replacement of brandContentReplacements) {
    const [,locale,namespace,...keys]=replacement.pathTo.split('.');
    const language=locale as keyof typeof messages;
    // An explicitly saved namespace owns every field, including intentional blanks.
    if(Object.hasOwn(snapshot.messages[language],namespace))continue;
    const value=replacement.pathFrom.split('.').reduce<unknown>((node,key)=>node&&typeof node==='object'?(node as Record<string,unknown>)[key]:undefined,snapshot);
    if(typeof value!=='string'||value===replacement.original||value===replacement.approvedLegacy)continue;
    const leaf=keys.pop()!;
    const parent=keys.reduce<unknown>((node,key)=>(node as Record<string,unknown>)[key],messages[language][namespace]);
    (parent as Record<string,unknown>)[leaf]=value;
    if (namespace === 'BrandAbout' && leaf === 'title1') {
      // A pre-redesign title occupied the entire heading.
      Object.assign(parent as MessageTree, {title2: '', title3: ''});
    }
  }
  // Published snapshots may still carry the previous pricing defaults.
  const oldPricing = {
    en: {faq: 'LumiqTablet: MSRP USD599, VIP starts from USD359. LumiqOla: MSRP USD899, VIP starts from USD539.', annual: '{amount} total per year'},
    'zh-hant': {faq: 'LumiqTablet：建議售價 USD599，VIP USD359 起。LumiqOla：建議售價 USD899，VIP USD539 起。', annual: '每年實付 {amount}'},
    ja: {faq: 'LumiqTablet：希望小売価格 USD599、VIP は USD359 から。LumiqOla：希望小売価格 USD899、VIP は USD539 から。', annual: '年間の支払総額 {amount}'},
  };
  for (const locale of ['en', 'zh-hant', 'ja'] as const) {
    const saved = snapshot.messages[locale];
    const productCopy = withProductHeadings(locale, messages[locale], saved);
    // The overview and revised product headings shipped in the same editor version.
    // Once saved in that version, even an intentional return to a former title is an edit.
    messages[locale] = Object.hasOwn(saved, 'BrandPlansOverview')
      ? productCopy : withCurrentProductHeadings(productCopy, locale);
    if (!Object.hasOwn(saved, 'BrandDiscovery')) {
      const collectionCopy = withDiscoveryCopy(messages[locale], locale);
      messages[locale] = withOlaTagline(collectionCopy, locale);
    }
    const faq = messages[locale].BrandFaq as MessageTree;
    if (faq.a8 === oldPricing[locale].faq) messages[locale].BrandFaq = {...faq, a8: brandFaqMessages[locale].a8};
    const plans = messages[locale].BrandPlans as MessageTree;
    const hardware = plans.hardware as MessageTree;
    messages[locale].BrandPlans = {...plans,
      annualTotal: plans.annualTotal === oldPricing[locale].annual ? brandPlansMessages[locale].annualTotal as string : plans.annualTotal,
      hardware: {...hardware, msrp: hardware.msrp === 'MSRP' ? 'Suggested price' : hardware.msrp},
    };
  }
  return result;
}
