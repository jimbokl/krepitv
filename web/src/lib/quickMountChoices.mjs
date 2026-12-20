import { selectAffiliateOffer } from "./affiliateOffer.mjs";
import { vesaConflictFor } from "./vesaModelLookup.mjs";

const mechanisms = ["fixed", "tilt", "full-motion"];

// WASM owns fit and score. Within one mechanism display the first ranked mount
// with a live listing, or keep the best technical match without a store link.
export function quickMountChoices(model, matches, offers, options) {
  if (!model?.id || vesaConflictFor(model)) return [];
  const choices = new Map();
  for (const match of matches) {
    if (!match.compatible || match.fit_status !== "verified-fit") continue;
    const { mount } = match;
    if (choices.get(mount.mechanism)?.offer) continue;
    const offer = selectAffiliateOffer(offers, {
      entityId: mount.id, entityKind: "mount", modelId: model.id,
      pagePath: `/kronshteyny/${mount.id}/`,
    }, options);
    if (offer || !choices.has(mount.mechanism)) {
      choices.set(mount.mechanism, { mount, offer });
    }
  }
  return mechanisms.map(type => choices.get(type)).filter(Boolean);
}
