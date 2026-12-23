// Generated from contracts/ by scripts/sync-platform-contracts.mjs. Do not edit.
import type {ContentSnapshot} from './content';
import {withBrandContent} from './brand-content';
import {withPurchaseContent} from './purchase-copy';

/** The public site and both staff previews render the same effective copy. */
export function displayContent(snapshot: ContentSnapshot): ContentSnapshot {
  return withPurchaseContent(withBrandContent(snapshot));
}
