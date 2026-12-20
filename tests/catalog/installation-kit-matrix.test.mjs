import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import * as engine from "../../web/public/pkg/krepitv_engine.js";
import { buildInstallationKitWithEngine } from "../../web/src/lib/installationKit.js";
import { findCompatibleMounts } from "../../web/src/lib/catalog.js";
import { isMarketOfferExcludedForModel } from "../../web/src/lib/affiliateOffer.mjs";
import { modelOfferExclusions } from "../../scripts/affiliate/model-offer-exclusions.mjs";

const read = path => readFileSync(new URL("../../" + path, import.meta.url));
const json = path => JSON.parse(read(path));
const models = json("data/tv_models.json");
const mounts = json("data/mounts.json");

test("каждая разрешённая пара даёт план на настоящем WASM, конфликт не доходит до подбора", async (t) => {
  engine.initSync({ module: read("web/public/pkg/krepitv_engine_bg.wasm") });
  const graph = json("web/public/data/compatibility-graph.json");
  let plans = 0;
  let disputed = 0;
  for (const model of models) {
    const { matches } = JSON.parse(engine.match_mounts_json(
      model.weight_kg, model.diagonal_inches, model.vesa_width_mm, model.vesa_height_mm,
      "any", JSON.stringify(mounts),
    ));
    const verified = matches.filter(m => m.compatible && m.fit_status === "verified-fit");
    const edges = graph.filter(edge => edge.tv_id === model.id && edge.fit_status === "verified-fit");
    if (model.wall_mount_screws?.vesa_conflict) {
      assert.equal(edges.length, 0);
      assert.deepEqual(await findCompatibleMounts(model, mounts), []);
      await assert.rejects(buildInstallationKitWithEngine(engine, { model, mount: mounts[0] }), /VESA/);
      disputed += verified.length;
      continue;
    }
    assert.equal(edges.length, verified.length, model.id);
    for (const { mount } of verified) {
      const plan = await buildInstallationKitWithEngine(engine, {
        model, mount, requestedMechanism: mount.mechanism, wallProfile: "concrete",
        placement: { eye_height_cm: 105, viewing_distance_cm: 280, viewing_angle_degrees: 0,
          furniture_height_cm: 55, furniture_clearance_cm: 10, desired_turn_degrees: 0, safety_clearance_cm: 3 },
        cables: { routing: "open", connections: ["power", "hdmi"], spare_length_cm: 40 },
      });
      assert.equal(plan.compatibility.status, "verified", model.id);
      assert.equal(plan.section_order.length, 7);
      if (!model.wall_mount_screws?.groups?.every(g => Number.isFinite(g.length_mm))) {
        assert.equal(plan.screws.status, "needs-check", model.id);
        assert.equal(plan.screws.groups.length, 0);
      }
      plans++;
    }
  }
  t.diagnostic(`Проверено планов: ${plans}. Исключено из-за VESA: ${disputed}.`);
});

test("исключения витрины синхронизированы с каталогом и диапазонами в названиях", () => {
  assert.deepEqual(json("data/affiliate/model-offer-exclusions.json"), modelOfferExclusions(models),
    "Обновите исключения командой node scripts/affiliate/model-offer-exclusions.mjs");
  const byModel = new Map(models.map(model => [model.id, model]));
  for (const { model_id, offer } of json("data/affiliate/public-model-offers.json").placements) {
    const model = byModel.get(model_id);
    const range = offer.title.match(/\b(\d{2,3})\s*["″]?\s*[-–—]\s*(\d{2,3})\s*(?:["″]|дюйм)/iu);
    if (model.wall_mount_screws?.vesa_conflict ||
        (range && (model.diagonal_inches < Number(range[1]) || model.diagonal_inches > Number(range[2])))) {
      assert.ok(isMarketOfferExcludedForModel(offer, model_id), model_id + " / " + offer.title);
    }
  }
  assert.equal(isMarketOfferExcludedForModel({market_source_url: "https://market.yandex.ru/card/test/103196138017"}, "tcl-55c6k"), false);
});
