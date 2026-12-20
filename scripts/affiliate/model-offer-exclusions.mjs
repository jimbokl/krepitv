import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

// The seller's card may be narrower than the manufacturer's general specs.
// Limits from Market card titles reviewed 2026-12-20, keyed by stable card ID.
// Keep the original tracking manifest intact for attribution of past orders.
const listings = [
  ["103193855557", 22, 42], // Holder LCDS-5066
  ["103195508438", 32, 55], // iTECHmount PLB440NT
  ["103196138017", 32, 60], // KROMAX FLAT-4
];

export function modelOfferExclusions(models) {
  const rules = {};
  for (const model of models) {
    const excluded = model.wall_mount_screws?.vesa_conflict
      ? ["*"]
      : listings.filter(([, min, max]) =>
        !(model.diagonal_inches >= min && model.diagonal_inches <= max)
      ).map(([id]) => id);
    if (excluded.length) rules[model.id] = excluded;
  }
  return rules;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const models = JSON.parse(readFileSync(new URL("../../data/tv_models.json", import.meta.url)));
  const target = new URL("../../data/affiliate/model-offer-exclusions.json", import.meta.url);
  writeFileSync(target, JSON.stringify(modelOfferExclusions(models), null, 2) + "\n");
}
