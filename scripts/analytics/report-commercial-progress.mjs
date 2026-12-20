import { readFile } from "node:fs/promises";
import { parseArgs } from "node:util";
import { compareOrders, compareSearch, periodEnding, searchQuery, searchResults } from "./commercial-progress.mjs";

const { values } = parseArgs({ options: {
  end: { type: "string", default: new Date(Date.now() - 2 * 86400000).toISOString().slice(0, 10) },
  "baseline-end": { type: "string", default: "2026-12-18" },
  "baseline-orders": { type: "string" },
  orders: { type: "string", multiple: true, default: [] },
}});
const readJson = async path => JSON.parse(await readFile(path, "utf8"));
const credentials = process.env.YANDEX_ANALYTICS_CREDENTIALS;
if (!credentials) throw new Error("Укажите файл авторизации в YANDEX_ANALYTICS_CREDENTIALS");
const { access_token } = await readJson(credentials);
if (!access_token) throw new Error("Нет токена Метрики");
const models = await readJson(new URL("../../data/tv_models.json", import.meta.url));
const paths = new Set(models.map(model => "/modeli/" + model.id + "/"));
async function getPeriod(end) {
  const response = await fetch("https://api-metrika.yandex.net/stat/v1/data?" + searchQuery(end), {
    headers: { Authorization: "OAuth " + access_token },
    signal: AbortSignal.timeout(60000), redirect: "error",
  });
  if (!response.ok) throw new Error("Метрика вернула HTTP " + response.status);
  return { ...periodEnding(end), ...searchResults(await response.json(), paths) };
}
const baseline = await getPeriod(values["baseline-end"]);
const current = values.end === baseline.date2 ? baseline : await getPeriod(values.end);
const orders = compareOrders(
  values["baseline-orders"] ? await readJson(values["baseline-orders"]) : null,
  await Promise.all(values.orders.map(readJson)),
);
console.log(JSON.stringify({
  search: { baseline, current, overlap: baseline.date2 >= current.date1 && baseline.date1 <= current.date2,
    delta: compareSearch(baseline, current) },
  orders,
}, null, 2));
