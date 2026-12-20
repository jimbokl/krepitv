import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { quickMountChoices } from "../src/lib/quickMountChoices.mjs";
import { installationKitInteractionDetail } from "../src/lib/installationKitInteraction.mjs";

const model = { id: "tcl-55c6k" };
const match = (id, mechanism) => ({ compatible: true, fit_status: "verified-fit", mount: {id, mechanism} });
const snapshot = JSON.parse(readFileSync(new URL("../../data/affiliate/public-offers.json", import.meta.url)));
const now = Date.parse(snapshot.generated_at);
const matches = [match("kromax-flat-4", "tilt"), match("onkron-tm6", "tilt"),
  match("onkron-nn24", "fixed"), match("kromax-atlantis-45", "full-motion")];

test("быстрый подбор не выдаёт условное совпадение или спорную VESA за точную пару", () => {
  assert.deepEqual(quickMountChoices(model, [{...matches[0], fit_status:"conditional-fit"}], []), []);
  assert.deepEqual(quickMountChoices({...model,wall_mount_screws:{vesa_conflict:{}}},matches,snapshot.offers,{now}), []);
  const rows = quickMountChoices(model, matches, snapshot.offers, {now});
  assert.equal(rows.length, 3);
  assert.equal(new Set(rows.map(r => r.mount.mechanism)).size, 3);

  for (const row of rows) if (row.offer) assert.equal(row.mount.id, row.offer.entity_id);
});

test("нет актуальных ссылок — остаются технические варианты", () => {
  const rows = quickMountChoices(model, matches, snapshot.offers, { now: now + 72 * 3600000 });
  assert.equal(rows.length, 3);
  assert.ok(rows.every(row => !row.offer));
});

test("этапы мастера не отправляют замеры или строку поиска", () => {
  const event = { action: "wall_step", status: "observed", section: "selection" };
  assert.deepEqual(installationKitInteractionDetail({...event,height:123,query:"test"}),event);
  assert.equal(installationKitInteractionDetail({...event,action:"not-a-stage"}),null);
});

test("когда инструкция требует вертикальный экран, мастер не предлагает наклон", () => {
  for (const id of ["hisense-65u7s", "hisense-55u7s", "hisense-55e7s"]) {
    const rows = quickMountChoices({ id }, matches, snapshot.offers, { now });
    assert.deepEqual(rows.map(row => row.mount.mechanism), ["fixed", "full-motion"]);
  }
});
