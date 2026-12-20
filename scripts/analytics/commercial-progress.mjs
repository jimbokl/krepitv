import { assertSafeOrdersAggregate } from "../affiliate/orders.mjs";

const day = 86400000;
export function periodEnding(end) {
  const ms = Date.parse(end + "T00:00:00Z");
  if (!Number.isFinite(ms) || new Date(ms).toISOString().slice(0, 10) !== end) {
    throw new Error("Дата окончания должна быть в формате ГГГГ-ММ-ДД");
  }
  return { date1: new Date(ms - 27 * day).toISOString().slice(0, 10), date2: end };
}

export function searchQuery(end) {
  return new URLSearchParams({
    ...periodEnding(end), ids: "111176777", accuracy: "full", limit: "10000",
    dimensions: "ym:s:startURLPath",
    // The audit used last significant source. Do not mix it with last touch.
    filters: "ym:s:lastsignTrafficSource=='organic' AND ym:s:startURL!*'metrika-test' AND ym:s:startURL!*'_ym_status-check'",
    metrics: ["visits", "users", "goal612599249visits", "goal590833702visits", "goal590833702reaches"]
      .map(metric => "ym:s:" + metric).join(","),
  });
}

function summarize([visits, users, offerVisits, clickVisits, clicks]) {
  return {
    visits, users, offerVisits, clickVisits, clicks,
    clickRatePct: visits ? 100 * clickVisits / visits : null,
  };
}

export function searchResults(payload, modelPaths) {
  const valid = values => Array.isArray(values) && values.length === 5 &&
    values.every(value => Number.isSafeInteger(value) && value >= 0);
  if (!Array.isArray(payload.data) || payload.sample_share !== 1 ||
      payload.total_rows !== payload.data.length || !valid(payload.totals)) {
    throw new Error("Неполный ответ Метрики или выборочные данные");
  }
  // Visitors can land on several models. Only API totals give a unique user count.
  const models = [0, null, 0, 0, 0];
  for (const { dimensions, metrics } of payload.data) {
    if (!valid(metrics)) throw new Error("Некорректные данные по странице входа");
    if (!modelPaths.has(dimensions[0]?.name)) continue;
    for (const i of [0, 2, 3, 4]) models[i] += metrics[i];
  }
  return { all: summarize(payload.totals), models: summarize(models) };
}

export function compareSearch(base, current) {
  return Object.fromEntries(["all", "models"].map(scope => {
    const a = base[scope], b = current[scope];
    return [scope, {
      visits: b.visits - a.visits, clickVisits: b.clickVisits - a.clickVisits,
      percentagePoints: a.clickRatePct == null || b.clickRatePct == null
        ? null : b.clickRatePct - a.clickRatePct,
    }];
  }));
}

function monthly(raw) {
  const item = assertSafeOrdersAggregate(raw);
  if (item.data_as_of !== item.api_window.update_end) throw new Error("Даты синхронизации расходятся");
  return {
    month: item.month, asOf: item.data_as_of, approved: item.approved,
    onHold: item.pending_current.on_hold_orders, new: item.pending_current.new_orders,
    cancelled: item.cancelled_in_month.orders, quarantined: item.quarantined_current.orders,
  };
}

export function compareOrders(baseline, reports) {
  // Snapshots cover a calendar month by status update. Never sum successive snapshots.
  const base = baseline ? monthly(baseline) : null;
  const byMonth = new Map();
  for (const report of reports) {
    const item = monthly(report);
    const prev = byMonth.get(item.month);
    if (!prev || Date.parse(item.asOf) > Date.parse(prev.asOf)) byMonth.set(item.month, item);
  }
  const months = [...byMonth.values()].sort((a, b) => a.month.localeCompare(b.month));
  const updated = byMonth.get(base?.month);
  const comparable = updated && Date.parse(updated.asOf) >= Date.parse(base.asOf) &&
    !updated.quarantined && !base.quarantined;
  return {
    baseline: base, months,
    baselineMonthDelta: comparable ? {
      orders: updated.approved.orders - base.approved.orders,
      payment_kopecks: updated.approved.payment_kopecks - base.approved.payment_kopecks,
    } : null,
    latestApproved: months.at(-1)?.approved ?? null,
  };
}
