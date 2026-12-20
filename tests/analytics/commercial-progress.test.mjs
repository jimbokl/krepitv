import test from "node:test";
import assert from "node:assert/strict";
import { compareOrders, compareSearch, periodEnding, searchQuery, searchResults } from "../../scripts/analytics/commercial-progress.mjs";

test("28 дней с последним значимым поисковым источником и исключениями аудита", () => {
  assert.deepEqual(periodEnding("2026-12-18"), { date1: "2026-11-21", date2: "2026-12-18" });
  assert.throws(() => periodEnding("2026-02-29"));
  const filters = searchQuery("2026-12-18").get("filters");
  assert.match(filters, /lastsignTrafficSource=='organic'/);
  assert.match(filters, /metrika-test/);
  assert.match(filters, /_ym_status-check/);
});

test("конверсия считается по визитам с переходом, пользователи берутся из итогов", () => {
  const paths = new Set(["/modeli/a/", "/modeli/b/"]);
  const payload = {
    totals: [10, 4, 6, 3, 8], total_rows: 3, sample_share: 1,
    data: [
      { dimensions: [{ name: "/modeli/a/" }], metrics: [4, 4, 4, 2, 6] },
      { dimensions: [{ name: "/modeli/b/" }], metrics: [1, 1, 1, 0, 0] },
      { dimensions: [{ name: "/modeli/" }], metrics: [5, 3, 1, 1, 2] },
    ],
  };
  const report = searchResults(payload, paths);
  assert.equal(report.models.users, null);
  assert.equal(report.all.users, 4);
  assert.equal(report.models.clickRatePct, 40);
  assert.equal(report.all.clickRatePct, 30);
  const empty = searchResults({ totals: [0,0,0,0,0], data: [], total_rows: 0, sample_share: 1 }, paths);
  assert.equal(compareSearch(empty, report).all.percentagePoints, null);
  assert.throws(() => searchResults({ ...payload, sample_share: 0.7 }, paths));
  assert.throws(() => searchResults({ ...payload, total_rows: 4 }, paths));
});

function aggregate(asOf, n) {
  return {
    schema_version: 2, kind: "krepitv_affiliate_orders_monthly_aggregate",
    month: asOf.slice(0, 7), generated_at: asOf, data_as_of: asOf,
    api_window: { update_start: "2026-09-01T00:00:00.000Z", update_end: asOf,
      pages: 1, records: 1+n, known_records: 1+n, quarantined_records: 0 },
    approved: { orders: n, payment_kopecks: n*1000 },
    pending_current: { new_orders: 0, on_hold_orders: 1, payment_kopecks: 2500,
      note: "Не является подтверждённой выручкой" },
    cancelled_in_month: { orders: 0 }, quarantined_current: { orders: 0 },
    attribution_winners: {
      dimensions: ["surface", "landing_path", "entity_id", "rank"], rows: [],
      unattributed: { orders: { APPROVED: n, NEW: 0, ON_HOLD: 1, CANCELLED: 0 },
        approved_payment_kopecks: n*1000 },
    },
  };
}

test("месячные срезы заменяют друг друга, ожидание и пропуски не дают доход", () => {
  const base = aggregate("2026-12-02T00:00:00.000Z", 0);
  const newer = aggregate("2026-12-19T00:00:00.000Z", 1);
  const next = aggregate("2027-01-03T00:00:00.000Z", 0);
  const report = compareOrders(base, [newer, base, newer, next]);
  assert.equal(report.months.length, 2);
  assert.deepEqual(report.baselineMonthDelta, { orders: 1, payment_kopecks: 1000 });
  assert.equal(report.latestApproved.payment_kopecks, 0);
  assert.equal(compareOrders(base, []).latestApproved, null);
  assert.equal(compareOrders(base, [next]).baselineMonthDelta, null);
  assert.equal(compareOrders(newer, [base]).baselineMonthDelta, null);
  assert.throws(() => compareOrders(base, [{ ...newer, raw: [] }]));
});
