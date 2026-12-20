import assert from "node:assert/strict";
import test from "node:test";
import {
  AFFILIATE_ELIGIBLE_REGION_AREAS_RU,
  buildMetrikaInteractionUrl,
  buildMetrikaMarketClickAttributionUrl,
  buildMetrikaFunnelUrl,
  buildMetrikaToolUsageUrl,
  evaluateDailyTrafficGoal,
  fetchMetrikaFunnel,
} from "../../scripts/analytics/metrika-funnel.mjs";

const token = "secret-token-" + "x".repeat(24);
const goalIds = {
  result_completed: 101,
  mount_detail_click: 102,
  market_click: 103,
  installation_kit_interaction: 104,
  tool_usage: 105,
  selection_start: 106,
};

function response(payload, status = 200) {
  return {
    ok: status >= 200 && status < 300,
    status,
    async text() { return JSON.stringify(payload); },
  };
}

test("organic URL has fixed full-accuracy filters and ordered goal metrics", () => {
  const url = buildMetrikaFunnelUrl({
    counterId: 111176777,
    date1: "2026-07-01",
    date2: "2026-07-31",
    goalIds,
    organicOnly: true,
  });
  assert.equal(url.origin + url.pathname, "https://api-metrika.yandex.net/stat/v1/data");
  assert.equal(url.searchParams.get("accuracy"), "full");
  assert.equal(url.searchParams.get("dimensions"), "ym:s:date");
  assert.equal(
    url.searchParams.get("metrics"),
    "ym:s:visits,ym:s:users,ym:s:goal101reaches,ym:s:goal106reaches,ym:s:goal102reaches,ym:s:goal103reaches",
  );
  assert.match(url.searchParams.get("filters"), /lastTrafficSource=='organic'/);
  assert.match(url.searchParams.get("filters"), /metrika-test/);
  assert.match(url.searchParams.get("filters"), /_ym_status-check/);
});

test("organic landing outcome URL groups only by query-free canonical path", () => {
  const url = buildMetrikaFunnelUrl({
    counterId: 111176777,
    date1: "2026-07-01",
    date2: "2026-07-31",
    goalIds,
    landingOutcomesOnly: true,
  });
  assert.equal(url.searchParams.get("dimensions"), "ym:s:startURLPath");
  assert.equal(url.searchParams.get("sort"), "-ym:s:goal101reaches");
  assert.equal(url.searchParams.get("limit"), "1000");
  assert.match(url.searchParams.get("filters"), /lastTrafficSource=='organic'/);
  assert.match(url.searchParams.get("filters"), /metrika-test/);
  assert.match(url.searchParams.get("filters"), /_ym_status-check/);
});

test("eligible-region organic URL is explicit and accepted as one segment", () => {
  const url = buildMetrikaFunnelUrl({
    affiliateEligibleRegionsOnly: true,
    counterId: 111176777,
    date1: "2026-07-01",
    date2: "2026-07-31",
    goalIds,
  });
  assert.equal(url.searchParams.get("lang"), "ru");
  assert.equal(url.searchParams.get("dimensions"), "ym:s:date");
  assert.match(url.searchParams.get("filters"), /lastTrafficSource=='organic'/);
  for (const area of AFFILIATE_ELIGIBLE_REGION_AREAS_RU) {
    assert.match(url.searchParams.get("filters"), new RegExp(area));
  }
  assert.equal(AFFILIATE_ELIGIBLE_REGION_AREAS_RU.length, 14);
});

test("daily traffic URL excludes internal and tagged test visits", () => {
  const url = buildMetrikaFunnelUrl({
    counterId: 111176777,
    dailyQualifiedTrafficOnly: true,
    date1: "2026-07-01",
    date2: "2026-07-31",
    goalIds,
  });
  assert.equal(url.searchParams.get("dimensions"), "ym:s:date");
  assert.equal(url.searchParams.get("sort"), "ym:s:date");
  assert.match(url.searchParams.get("filters"), /NOT\(ym:s:lastTrafficSource=='internal'\)/);
  assert.match(url.searchParams.get("filters"), /metrika-test/);
  assert.match(url.searchParams.get("filters"), /_ym_status-check/);
});

test("daily traffic gate requires more than 1000 users for seven trailing days", () => {
  const rows = Array.from({ length: 8 }, (_, index) => ({
    date: `2026-07-${String(index + 1).padStart(2, "0")}`,
    users: index === 0 ? 1000 : 1001,
  }));
  assert.deepEqual(evaluateDailyTrafficGoal(rows), {
    metric: "ym:s:users",
    coverage: "Нижняя граница: посетители с включённой аналитикой, без сохранённого отказа",
    comparison: "greater_than",
    threshold_users: 1000,
    required_consecutive_days: 7,
    trailing_consecutive_days: 7,
    longest_consecutive_days: 7,
    status: "lower_bound_reached",
  });
});

test("interaction URL requests only controlled goal-parameter levels", () => {
  const url = buildMetrikaInteractionUrl({
    counterId: 111176777,
    date1: "2026-07-01",
    date2: "2026-07-31",
    goalIds,
  });
  assert.equal(
    url.searchParams.get("metrics"),
    "ym:ep:eventsNumber",
  );
  assert.match(url.searchParams.get("dimensions"), /ym:ep:eventParamsLevel1/u);
  assert.equal(url.searchParams.get("filters"), "ym:ep:actionGoal==104");
});

test("tool usage URL запрашивает параметры событий только нужной цели", () => {
  const url = buildMetrikaToolUsageUrl({
    counterId: 111176777,
    date1: "2026-07-01",
    date2: "2026-07-31",
    goalId: goalIds.tool_usage,
  });
  assert.equal(url.searchParams.get("preset"), "goal_params");
  assert.equal(url.searchParams.get("metrics"), "ym:ep:eventsNumber");
  assert.equal(url.searchParams.get("dimensions"), "ym:ep:actionGoal,ym:ep:eventParamsLevel1,ym:ep:eventParamsLevel2,ym:ep:eventParamsLevel3,ym:ep:eventParamsLevel4,ym:ep:eventParamsLevel5");
  assert.equal(url.searchParams.get("filters"), "ym:ep:actionGoal==105");
  assert.equal(url.searchParams.get("accuracy"), "full");
});

test("market click attribution URL uses the current event-parameter report", () => {
  const url = buildMetrikaMarketClickAttributionUrl({
    counterId: 111176777,
    date1: "2026-07-01",
    date2: "2026-07-31",
    goalId: goalIds.market_click,
  });
  assert.equal(url.searchParams.get("preset"), "goal_params");
  assert.equal(url.searchParams.get("metrics"), "ym:ep:eventsNumber");
  assert.equal(
    url.searchParams.get("dimensions"),
    "ym:ep:eventURLPath,ym:ep:actionGoal,ym:ep:eventParamsLevel1,ym:ep:eventParamsLevel2,ym:ep:eventParamsLevel3,ym:ep:eventParamsLevel4,ym:ep:eventParamsLevel5",
  );
  assert.equal(url.searchParams.get("filters"), "ym:ep:actionGoal==103");
  assert.equal(url.searchParams.get("sort"), "-ym:ep:eventsNumber");
  assert.equal(url.searchParams.get("accuracy"), "full");
  assert.equal(url.searchParams.get("limit"), "1000");
});

test("report keeps authoritative users total and strips source labels and token", async () => {
  const calls = [];
  const privateModelVid = "krepitvModelTcl55c6kOne";
  const privateHubVid = "krepitvSeoHubOne";
  const privatePlacementId = "model-tcl-55c6k-r01-itech-slt-460";
  const placementAttributionIndex = new Map([
    [privateModelVid, {
      vid: privateModelVid,
      surface: "model_page",
      landing_path: "/modeli/tcl-55c6k/",
      placement_id: privatePlacementId,
      rank: 1,
      entity_id: "itech-slt-460",
    }],
    [privateHubVid, {
      vid: privateHubVid,
      surface: "seo_hub",
      landing_path: "/kronshteyny-onkron/",
      placement_id: "seo-hub-onkron-r01-onkron-tm6",
      rank: 1,
      entity_id: "onkron-tm6",
    }],
  ]);
  const fetchImpl = async (url, options) => {
    calls.push({ url, options });
    if (
      url.searchParams.get("preset") === "goal_params"
      && url.searchParams.get("filters") === "ym:ep:actionGoal==103"
    ) {
      return response({
        totals: [2],
        data: [
          {
            dimensions: [
              { id: "/modeli/tcl-55c6k/" },
              { id: "103", name: "Переход на Яндекс Маркет" },
              { name: "vid" },
              { name: privateModelVid },
            ],
            metrics: [1],
          },
          {
            dimensions: [
              { id: "/kronshteyny-onkron/" },
              { id: "103", name: "Переход на Яндекс Маркет" },
              { name: "vid" },
              { name: privateHubVid },
            ],
            metrics: [1],
          },
          {
            dimensions: [
              { id: "/kronshteyny-onkron/" },
              { id: "103" },
              { name: "entity_id" },
              { name: "onkron-tm6" },
            ],
            metrics: [1],
          },
          {
            dimensions: [
              { id: "/wrong-page/" },
              { id: "103" },
              { name: "vid" },
              { name: privateModelVid },
            ],
            metrics: [1],
          },
          {
            dimensions: [
              { id: "/modeli/tcl-55c6k/" },
              { id: "999" },
              { name: "vid" },
              { name: privateModelVid },
            ],
            metrics: [1],
          },
        ],
        sampled: false,
        sample_share: 1,
        data_lag: 0,
      });
    }
    if (url.searchParams.get("filters") === "ym:ep:actionGoal==105") {
      return response({
        totals: [4],
        data: [
          { dimensions: [{ id: "105" }, { name: "tool_id" }, { name: "height_calculator" }], metrics: [3] },
          { dimensions: [{ id: "105" }, { name: "tool_id" }, { name: "unknown_user_value" }], metrics: [1] },
        ],
        sampled: false,
        sample_share: 1,
        data_lag: 0,
      });
    }
    if (url.searchParams.get("filters") === "ym:ep:actionGoal==101") {
      return response({
        totals: [3],
        data: [
          { dimensions: [{ id: "101" }, { name: "tool_id" }, { name: "height_calculator" }], metrics: [2] },
          { dimensions: [{ id: "101" }, { name: "tool_id" }, { name: "tv_energy_calculator" }], metrics: [1] },
        ],
        sampled: false,
        sample_share: 1,
        data_lag: 0,
      });
    }
    if (url.searchParams.get("metrics") === "ym:s:goal105reaches") {
      return response({ totals: [4], data: [], sampled: false, sample_share: 1, data_lag: 0 });
    }
    if (url.searchParams.get("metrics") === "ym:s:goal101reaches") {
      return response({ totals: [3], data: [], sampled: false, sample_share: 1, data_lag: 0 });
    }
    if (url.searchParams.get("dimensions") === "ym:s:startURLPath") {
      return response({
        totals: [7, 6, 5, 0, 1, 0],
        data: [
          {
            dimensions: [{ name: "/skolko-elektroenergii-potreblyaet-televizor/" }],
            metrics: [3, 2, 4, 0, 0, 0],
          },
          {
            dimensions: [{ id: "/modeli/tcl-55c6k/" }],
            metrics: [1, 1, 0, 0, 1, 0],
          },
          {
            dimensions: [{ name: "/support/user-at-example/" }],
            metrics: [1, 1, 1, 0, 0, 0],
          },
          {
            dimensions: [{ name: "/kak-otklyuchit-subtitry-na-televizore/" }],
            metrics: [2, 2, 0, 0, 0, 0],
          },
        ],
        sampled: false,
        sample_share: 1,
        data_lag: 0,
      });
    }
    if (url.searchParams.get("filters") === "ym:ep:actionGoal==104") {
      return response({
        totals: [3],
        data: [
          { dimensions: [{ name: "action" }, { name: "checks_opened" }], metrics: [2] },
          { dimensions: [{ name: "action" }, { name: "print_started" }], metrics: [1] },
        ],
        sampled: false,
        sample_share: 1,
        data_lag: 0,
      });
    }
    if (url.searchParams.get("filters")?.startsWith("NOT(")) {
      return response({
        totals: [2, 1, 0, 0, 0, 0],
        data: [
          { dimensions: [{ id: "2026-07-30" }], metrics: [2, 1, 0, 0, 0, 0] },
        ],
        sampled: false,
        sample_share: 1,
        data_lag: 0,
      });
    }
    const organic = url.searchParams.has("filters");
    return response(organic ? {
      totals: [0, 0, 0, 0, 0, 0],
      data: [],
      sampled: false,
      sample_share: 1,
      data_lag: 0,
    } : {
      totals: [3, 1, 0, 0, 0, 0],
      data: [
        { dimensions: [{ id: "direct", name: "Прямые заходы" }], metrics: [2, 1, 0, 0, 0, 0] },
        { dimensions: [{ id: "internal", name: "Внутренние переходы" }], metrics: [1, 1, 0, 0, 0, 0] },
      ],
      sampled: false,
      sample_share: 1,
      data_lag: 0,
    });
  };
  const report = await fetchMetrikaFunnel({
    allowedLandingPaths: new Set([
      "/kak-otklyuchit-subtitry-na-televizore/",
      "/modeli/tcl-55c6k/",
      "/kronshteyny-onkron/",
      "/skolko-elektroenergii-potreblyaet-televizor/",
    ]),
    counterId: 111176777,
    date1: "2026-07-29",
    date2: "2026-07-31",
    fetchImpl,
    goalIds,
    now: new Date("2026-07-31T10:24:00.000Z"),
    placementAttributionIndex,
    token,
  });
  assert.equal(report.all_consenting.users, 1);
  assert.deepEqual(report.source_breakdown.map((item) => [item.source, item.visits]), [
    ["direct", 2],
    ["internal", 1],
  ]);
  assert.equal(report.organic_excluding_tests.users, 0);
  assert.equal(report.eligible_regions_organic_excluding_tests.users, 0);
  assert.deepEqual(report.organic_outcomes_by_landing, {
    state: "available",
    coverage: "Только страницы из текущего sitemap и строки с полезным результатом или переходом",
    rows: [
      {
        path: "/skolko-elektroenergii-potreblyaet-televizor/",
        visits: 3,
        users: 2,
        result_completed: 4,
        selection_start: 0,
        mount_detail_click: 0,
        market_click: 0,
      },
      {
        path: "/modeli/tcl-55c6k/",
        visits: 1,
        users: 1,
        result_completed: 0,
        selection_start: 0,
        mount_detail_click: 1,
        market_click: 0,
      },
    ],
    suppressed: {
      not_in_sitemap: 1,
      zero_outcome: 1,
    },
  });
  assert.deepEqual(report.installation_kit_interactions, {
    breakdown_state: "available",
    coverage: "События этапов подбора и действий со сводкой по всем источникам",
    parameter_events: 3,
    actions: {
      checks_opened: 2,
      cable_check_opened: 0,
      print_started: 1,
      offers_ready: 0, matches_only: 0, no_match: 0, vesa_conflict: 0,
      wall_step: 0, motion_step: 0, mount_step: 0, placement_step: 0,
      match_error: 0, plan_error: 0,
    },
    revenue_interpretation: "not_revenue",
  });
  assert.deepEqual(report.tool_usage, {
    breakdown_state: "available",
    coverage: "Достижения целей и события с параметрами по всем источникам; органика и путь одного посетителя не выделяются",
    total_started_reaches: 4,
    total_completed_reaches: 3,
    parameter_events: {
      started: 4,
      completed: 3,
      comparable_to_goal_reaches: true,
    },
    tools: [
      {
        tool_id: "height_calculator",
        started_events: 3,
        completed_events: 2,
      },
      {
        tool_id: "tv_energy_calculator",
        started_events: 0,
        completed_events: 1,
      },
    ],
  });
  assert.deepEqual(report.market_click_attribution, {
    state: "available",
    coverage: "События с проверенным размещением и совпадающим путём страницы",
    dimensions: ["surface", "landing_path", "entity_id", "rank"],
    total_reaches: 2,
    attributed_reaches: 2,
    unattributed_reaches: 0,
    rows: [
      {
        surface: "model_page",
        landing_path: "/modeli/tcl-55c6k/",
        entity_id: "itech-slt-460",
        rank: 1,
        market_clicks: 1,
      },
      {
        surface: "seo_hub",
        landing_path: "/kronshteyny-onkron/",
        entity_id: "onkron-tm6",
        rank: 1,
        market_clicks: 1,
      },
    ],
    suppressed_parameter_rows: 3,
    revenue_interpretation: "not_revenue",
  });
  assert.deepEqual(report.daily_consenting_excluding_internal_tests, [
    { date: "2026-07-29", visits: 0, users: 0 },
    { date: "2026-07-30", visits: 2, users: 1 },
    { date: "2026-07-31", visits: 0, users: 0 },
  ]);
  assert.equal(report.daily_traffic_goal.status, "lower_bound_not_reached");
  assert.equal(calls.length, 11);
  assert.equal(calls.every((call) => call.options.headers.Authorization === `OAuth ${token}`), true);
  assert.equal(JSON.stringify(report).includes(token), false);
  assert.equal(JSON.stringify(report).includes("Прямые заходы"), false);
  assert.equal(JSON.stringify(report).includes("user-at-example"), false);
  assert.equal(JSON.stringify(report).includes(privateModelVid), false);
  assert.equal(JSON.stringify(report).includes(privateHubVid), false);
  assert.equal(JSON.stringify(report).includes(privatePlacementId), false);
  assert.equal(JSON.stringify(report).toLowerCase().includes('"vid"'), false);
  assert.equal(JSON.stringify(report).toLowerCase().includes("placement_id"), false);
  assert.equal(JSON.stringify(report).toLowerCase().includes("clid"), false);
});

test("report keeps aggregate funnel totals when goal parameter dimensions are unsupported", async () => {
  const fetchImpl = async (url) => {
    if (/paramsLevel|eventParamsLevel/u.test(url.searchParams.get("dimensions") ?? "")) {
      return response({ errors: [{ error_type: "invalid_parameter" }] }, 400);
    }
    const metrics = url.searchParams.get("metrics") ?? "";
    if (metrics === "ym:s:goal104reaches") {
      return response({ totals: [2], data: [], sampled: false, sample_share: 1, data_lag: 0 });
    }
    if (metrics === "ym:s:goal105reaches") {
      return response({ totals: [3], data: [], sampled: false, sample_share: 1, data_lag: 0 });
    }
    if (metrics === "ym:s:goal101reaches") {
      return response({ totals: [1], data: [], sampled: false, sample_share: 1, data_lag: 0 });
    }
    const totals = [4, 3, 1, 1, 0, 0];
    return response({
      totals,
      data: url.searchParams.get("dimensions") === "ym:s:date"
        ? [{ dimensions: [{ id: "2026-08-30" }], metrics: totals }]
        : [{ dimensions: [{ id: "organic" }], metrics: totals }],
      sampled: false,
      sample_share: 1,
      data_lag: 0,
    });
  };

  const report = await fetchMetrikaFunnel({
    counterId: 111176777,
    date1: "2026-08-30",
    date2: "2026-08-30",
    fetchImpl,
    goalIds,
    token,
  });

  assert.equal(report.organic_excluding_tests.result_completed, 1);
  assert.equal(report.organic_excluding_tests.selection_start, 1);
  assert.deepEqual(report.installation_kit_interactions, {
    breakdown_state: "unavailable",
    coverage: "Агрегат цели без разбивки по параметрам",
    total_reaches: 2,
    actions: null,
    revenue_interpretation: "not_revenue",
  });
  assert.deepEqual(report.tool_usage, {
    breakdown_state: "unavailable",
    coverage: "Достижения целей по всем источникам без разбивки по инструментам",
    total_started_reaches: 3,
    total_completed_reaches: 1,
    parameter_events: null,
    tools: null,
  });
});

test("parameter-event counts never replace or silently divide goal reaches", async () => {
  const fetchImpl = async (url) => {
    const filter = url.searchParams.get("filters");
    if (filter === "ym:ep:actionGoal==105" || filter === "ym:ep:actionGoal==101") {
      const started = filter.endsWith("105");
      return response({
        totals: [started ? 2 : 1],
        data: [{
          dimensions: [{ id: started ? "105" : "101" }, { name: "tool_id" }, { name: "height_calculator" }],
          metrics: [started ? 2 : 1],
        }],
        sampled: false,
        sample_share: 1,
        data_lag: 0,
      });
    }
    const metric = url.searchParams.get("metrics") ?? "";
    if (metric === "ym:s:goal105reaches" || metric === "ym:s:goal101reaches") {
      return response({ totals: [metric.includes("105") ? 1 : 0], data: [], sampled: false, sample_share: 1, data_lag: 0 });
    }
    if (/paramsLevel|eventParamsLevel/u.test(url.searchParams.get("dimensions") ?? "")) {
      return response({ totals: [0], data: [], sampled: false, sample_share: 1, data_lag: 0 });
    }
    return response({ totals: [0, 0, 0, 0, 0, 0], data: [], sampled: false, sample_share: 1, data_lag: 0 });
  };
  const report = await fetchMetrikaFunnel({
    counterId: 111176777,
    date1: "2026-09-15",
    date2: "2026-09-28",
    fetchImpl,
    goalIds,
    token,
  });
  assert.equal(report.tool_usage.total_started_reaches, 1);
  assert.equal(report.tool_usage.total_completed_reaches, 0);
  assert.deepEqual(report.tool_usage.parameter_events, {
    started: 2,
    completed: 1,
    comparable_to_goal_reaches: false,
  });
  assert.deepEqual(report.tool_usage.tools, [{
    tool_id: "height_calculator",
    started_events: 2,
    completed_events: 1,
  }]);
});

test("report serializes API requests so one run cannot exhaust the account parallel quota", async () => {
  let inFlight = 0;
  let maximumInFlight = 0;
  const fetchImpl = async (url) => {
    inFlight += 1;
    maximumInFlight = Math.max(maximumInFlight, inFlight);
    await new Promise((resolve) => setImmediate(resolve));
    const overloaded = inFlight > 1;
    inFlight -= 1;

    if (overloaded) {
      return response({ errors: [{ error_type: "quota_parallel_requests_by_uid" }] }, 429);
    }
    const dimensions = url.searchParams.get("dimensions") ?? "";
    if (/^ym:s:goal\d+reaches$/u.test(url.searchParams.get("metrics") ?? "")) {
      return response({ totals: [0], data: [], sampled: false, sample_share: 1, data_lag: 0 });
    }
    if (/paramsLevel|eventParamsLevel/u.test(dimensions)) {
      return response({
        totals: [0],
        data: [],
        sampled: false,
        sample_share: 1,
        data_lag: 0,
      });
    }
    return response({
      totals: [0, 0, 0, 0, 0, 0],
      data: [],
      sampled: false,
      sample_share: 1,
      data_lag: 0,
    });
  };

  const report = await fetchMetrikaFunnel({
    counterId: 111176777,
    date1: "2026-08-26",
    date2: "2026-09-01",
    fetchImpl,
    goalIds,
    token,
  });

  assert.equal(maximumInFlight, 1);
  assert.equal(report.organic_excluding_tests.users, 0);
});

test("invalid dates, missing goal ids and malformed totals fail closed", async () => {
  assert.throws(() => buildMetrikaFunnelUrl({
    counterId: 1,
    date1: "2026-02-30",
    date2: "2026-03-01",
    goalIds,
  }), /real ascending ISO dates/);
  assert.throws(() => buildMetrikaFunnelUrl({
    counterId: 1,
    date1: "2026-03-01",
    date2: "2026-03-02",
    goalIds: { ...goalIds, market_click: null },
  }), /market_click/);
  await assert.rejects(fetchMetrikaFunnel({
    counterId: 1,
    date1: "2026-03-01",
    date2: "2026-03-02",
    fetchImpl: async () => response({ totals: [1, 2] }),
    goalIds,
    token,
  }), /invalid totals/);
});
