import {describe, expect, it} from 'vitest';
import {canvasCandidates} from '@/lib/generated/platform/visual-editor';
import {withBrandContent} from '@/lib/generated/platform/brand-content';
import {contentFields} from './fields';
import {currentSnapshot} from './current-snapshot';
import {validateDraft} from './schema';
import profiles from '../media/profiles.json';

// Fixed examples from the December walkthrough. Do not derive expectations from the field inventory.
const examples = [
  ['/', 'media.asset_a4b2063e90484449.assetId'],
  ['/', 'media.asset_1469a0e144ef7e2a.assetId'],
  ['/products/ola', 'messages.{locale}.BrandOlaPage.designTitle'],
  ['/products/ola', 'messages.{locale}.BrandOlaPage.conversationLine1 messages.{locale}.BrandOlaPage.conversationLine2'],
  ['/products/ola', 'messages.{locale}.BrandOlaPage.sceneLine1 messages.{locale}.BrandOlaPage.sceneLine2'],
  ['/products/ola', 'media.asset_341ef7b702c55829.assetId'],
  ['/products/ola', 'messages.{locale}.BrandOlaPage.pairLine1 messages.{locale}.BrandOlaPage.pairLine2'],
  ['/products/ola-go', 'messages.{locale}.BrandCompanion.title'],
  ['/products/ola-go', 'media.asset_94e4cb094cba33cf.assetId'],
  ['/products/ola-go', 'media.asset_92fd3c30968cbc37.assetId'],
  ['/products/ola-go', 'media.asset_5f21bf6c2f500259.assetId'],
  ['/products/ola-go', 'media.asset_017e7987ef331c24.assetId'],
  ['/products/print', 'messages.{locale}.BrandPrintPage.detailTitle'],
  ['/products/print', 'messages.{locale}.BrandPrintPage.storyTitle'],
  ['/products/print', 'messages.{locale}.BrandPrintPage.hardcoverTitle'],
  ['/products/print', 'messages.{locale}.BrandPrintPage.deliveryTitle'],
  ['/products/print', 'messages.{locale}.BrandPrintPage.galleryTitle'],
  ['/products/print', 'media.asset_d5013e20783f6a2b.assetId'],
  ['/products/print', 'media.asset_756634a1be11f056.assetId'],
  ['/products/print', 'media.asset_d45bfe2a37d1e2e5.assetId'],
  ['/products/nest', 'messages.{locale}.BrandOrbPage.features'],
  ['/products/nest', 'media.asset_dc26b27fe3117728.assetId'],
  ['/products/nest', 'media.asset_9a32e01b568635af.assetId'],
  ['/products/nest', 'media.asset_9ccabb9a31b94ad2.assetId'],
  ['/products/nest', 'messages.{locale}.BrandOrbPage.checkInBoard'],
  ['/products/nest', 'messages.{locale}.BrandOrbPage.photoFrame'],
  ['/products/nest', 'messages.{locale}.BrandOrbPage.gallery'],
  ['/products/nest', 'messages.{locale}.BrandOrb.finishes.title'],
  ['/story', 'media.asset_3f0e57544d2610e7.assetId'],
  ['/about', 'messages.{locale}.BrandAbout.closingLine1 messages.{locale}.BrandAbout.closingLine2'],
  ['/members', 'messages.{locale}.BrandMemberHeadings.profile'],
  ['/legal/privacy', 'messages.{locale}.BrandUpdate.privacy.title'],
] as const;
const editable = contentFields.filter(f => f.editable);
describe('quick editing on the current product pages', () => {
  it.each(examples)('%s resolves %s', (page, marker) => {
    for (const locale of ['zh-hant', 'en', 'ja'] as const) {
      const localized = marker.replaceAll('{locale}', locale);
      const paths = canvasCandidates(editable, currentSnapshot, locale, page, {marker:localized});
      expect(paths).toEqual(localized.split(' '));
      for (const path of paths) if (path.startsWith('media.')) {
        const slot = path.split('.')[1] as keyof typeof profiles;
        expect(profiles[slot].legacyUrl).toBe(currentSnapshot.media[slot].url);
        expect(profiles[slot]).not.toHaveProperty('readOnlyReason');
      }
    }
  });
  it('keeps each former Tablet image valid only in its original legacy slot', () => {
    const old = structuredClone(currentSnapshot);
    const passive = old.media.asset_27bcf70b57b916d5;
    const family = old.media.asset_4f5fb66ba7dc95fe;
    passive.url = '/assets/tablet-detail/generated/tablet-passive-screen-time-v2.png';
    family.url = '/assets/tablet-detail/generated/tablet-active-story-time-back-muted-20261001.png';
    expect(validateDraft(old).ok).toBe(true);
    [passive.url, family.url] = [family.url, passive.url];
    expect(validateDraft(old).ok).toBe(false);
  });
  it('adds missing leaves and slots to an old release without overwriting edits', () => {
    const old = structuredClone(currentSnapshot);
    const zh = old.messages['zh-hant'];
    delete zh.BrandOrbPage;
    delete zh.BrandOlaPage;
    delete old.media.asset_341ef7b702c55829;
    const finishes = (zh.BrandOrb as {finishes:{title:string}}).finishes;
    finishes.title = '找到適合你家空間的配色';
    expect(validateDraft(old).ok).toBe(true);
    const result = withBrandContent(old);
    expect(result.media.asset_341ef7b702c55829).toBeDefined();
    expect(old.media.asset_341ef7b702c55829).toBeUndefined();
    expect(finishes.title).toBe('找到適合你家空間的配色');
    expect(result.messages['zh-hant'].BrandOrb).toMatchObject({finishes:{title:'找到家庭空間\n合適的配色'}});
    const ola = result.messages['zh-hant'].BrandOlaPage as Record<string,string>;
    ola.designTitle = '';
    ola.sceneLine1 = '自訂文字';
    expect(withBrandContent(result).messages['zh-hant'].BrandOlaPage).toMatchObject({designTitle:'',sceneLine1:'自訂文字'});
    expect(validateDraft(result).ok).toBe(true);
  });
});
