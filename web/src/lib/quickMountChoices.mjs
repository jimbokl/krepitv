import purchaseNotes from "../../../data/model_purchase_notes.json" with { type: "json" };
import { selectAffiliateOffer } from "./affiliateOffer.mjs";
import { vesaConflictFor } from "./vesaModelLookup.mjs";

const mechanisms = ["fixed", "tilt", "full-motion"];

export function uprightNote(model) {
  return purchaseNotes[model?.id]?.upright_note ?? null;
}

// WASM owns fit and score. Within one mechanism display the first ranked mount
// with a live listing, or keep the best technical match without a store link.
export function quickMountChoices(model, matches, offers, options) {
  if (!model?.id || vesaConflictFor(model)) return [];
  const choices = new Map();
  const upright = uprightNote(model);
  for (const match of matches) {
    if (!match.compatible || match.fit_status !== "verified-fit") continue;
    const { mount } = match;
    if (upright && mount.mechanism === "tilt") continue;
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
