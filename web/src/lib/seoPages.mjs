export function isIndexableSeoPage(page) {
  return page?.indexable === true;
}

export function getHomeFeaturedPages(pages, limit = 4) {
  return pages
    .filter(
      (page) =>
        isIndexableSeoPage(page)
        && Number.isInteger(page.home_priority)
        && page.home_priority > 0,
    )
    .sort(
      (left, right) =>
        left.home_priority - right.home_priority
        || left.id.localeCompare(right.id, "ru"),
    )
    .slice(0, limit);
}

const HOME_DIAGNOSTIC_PAGE_IDS = [
  "tv-wont-turn-on",
  "tv-freezes",
  "tv-dark-screen",
  "tv-sound-no-picture",
  "tv-no-sound",
  "tv-remote-not-working",
  "tv-turns-off",
  "tv-no-internet",
  "tv-usb-not-seen",
];

export function getHomeDiagnosticPages(pages) {
  return HOME_DIAGNOSTIC_PAGE_IDS.flatMap((id) => {
    const page = pages.find((item) => item.id === id && isIndexableSeoPage(item));
    return page ? [page] : [];
  });
}

function relatedTitleTerms(title) {
  return new Set((title.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [])
    .filter((word) => word.length >= 4
      && !word.startsWith("телевизор")
      && !["через", "после", "перед", "нужно", "можно", "почему", "какой", "какая", "когда"].includes(word))
    .map((word) => Array.from(word).slice(0, 6).join("")));
}

function wirelessTopicGroup(pageId) {
  if (["adj-tv-screen-mirroring-ili-cast", "adj-iphone-na-televizor-airplay-ne-vidit", "adj-android-na-televizor-ne-transliruet"].includes(pageId)) return 0;
  if (["adj-tv-bluetooth-naushniki-zaderzhka", "adj-tv-bluetooth-kolonka-kak-podklyuchit"].includes(pageId)) return 1;
  return 2;
}

const UNIVERSE_PAGE_IDS = ["tv-wifi-5ghz", "tv-usb-wifi-adapter", "tv-wifi-drops", "tv-internet-speed", "tv-vrr-enable", "tv-allm-enable", "tv-dual-headphones", "tv-home-recommendations", "tv-start-screen", "tv-oled-qled-choice"];
const UNIVERSE_GROUPS = [
  ["tv-wifi-5ghz", "tv-usb-wifi-adapter", "tv-wifi-drops", "tv-internet-speed", "tv-wifi-limited", "tv-internet-setup"],
  ["tv-vrr-enable", "tv-allm-enable", "tv-120hz-enable", "tv-game-mode", "tv-hdr-enable", "hdmi-cable-checker"],
  ["tv-dual-headphones", "tv-headphones", "tv-bluetooth-setup", "tv-audio-video-sync", "tv-no-sound"],
  ["tv-home-recommendations", "tv-start-screen", "tv-store-mode", "tv-hdmi-cec", "tv-app-install", "smart-tv-setup"],
  ["tv-oled-qled-choice", "tv-purchase-checklist", "tv-screen-uniformity", "viewing-distance", "tv-game-mode", "tv-model-lookup"],
];

export function getRelatedPages(page, pages, limit = 6) {
  if (page.id === "monitor-mount") {
    return ["vesa", "how-to-find-vesa", "wall-material-check", "tv-mount-screws"]
      .map((id) => pages.find((item) => item.id === id && isIndexableSeoPage(item))).filter(Boolean).slice(0, limit);
  }
  if (UNIVERSE_PAGE_IDS.includes(page.id)) {
    return preferredRelatedIds(page.id).map((id) => pages.find((item) => item.id === id && isIndexableSeoPage(item))).filter(Boolean).slice(0, limit);
  }
  if (page.section === "Монтаж и размещение" || page.section === "Настройки и проверка ТВ") {
    const wallMaterials = [
      "adj-televizor-na-stenu-s-plitkoy", "adj-televizor-na-kirpichnuyu-stenu",
      "adj-televizor-na-pazogrebnevuyu-plitu", "adj-televizor-na-vagonku",
    ];
    const compatibility = [
      "adj-kreplenie-televizora-s-utoplennymi-vesa-otverstiyami",
      "adj-kronshteyn-dlya-oled-televizora", "adj-kronshteyn-dlya-televizora-100-dyuyma",
      "adj-vesa-400x200-kronshteyn", "adj-vesa-600x300-kronshteyn",
    ];
    const clearance = [
      "adj-rozetka-meshaet-kronshteynu-televizora", "adj-kronshteyn-dlya-televizora-v-nishe",
      "adj-povorot-televizora-na-90-gradusov",
    ];
    const heights = [
      "adj-razmetka-vysoty-kronshteyna-dlya-televizora",
      "adj-vysota-televizora-nad-tumboy", "adj-vysota-televizora-v-spalne",
      "adj-vysota-televizora-na-kuhne",
    ];
    const settingsHub = {
      "adj-kak-otklyuchit-taymer-na-televizore": "tv-turns-off",
      "adj-kak-udalit-prilozhenie-s-televizora": "tv-storage-cleanup",
      "adj-kak-uznat-narabotku-televizora": "tv-purchase-checklist",
      "adj-televizor-ne-vidit-wifi-set": "tv-no-internet",
    };
    const group = wallMaterials.includes(page.id) ? [...wallMaterials, "wall-material-check"]
      : compatibility.includes(page.id) ? [...compatibility, "vesa", "wall-mounted-tv"]
      : clearance.includes(page.id) ? [...clearance, "wall-mounted-tv", "full-motion-mount"]
      : heights.includes(page.id) ? [...heights, "mounting-height", "mounting-map"]
      : ["adj-kak-otklyuchit-taymer-na-televizore", "adj-kak-udalit-prilozhenie-s-televizora",
        "adj-kak-uznat-narabotku-televizora", "adj-televizor-ne-vidit-wifi-set", settingsHub[page.id]];
    return group.filter((id) => id && id !== page.id)
      .map((id) => pages.find((item) => item.id === id && isIndexableSeoPage(item)))
      .filter(Boolean).slice(0, limit);
  }
  if (page.section) {
    const hubId = {
      "Питание и розетки": "tv-zone-sockets",
      "Подсветка": "picture-setup",
      "Саундбары и звук": "soundbar-to-tv",
      "Эфир и антенна": "tv-antenna-connect",
      "Приставки и приложения": "smart-tv-box",
      "Пульты": "universal-remote",
      "HDMI и кабели": "hdmi-cable-checker",
      "Беспроводное подключение": ["phone-to-tv", "tv-bluetooth-setup", "tv-no-internet"][wirelessTopicGroup(page.id)],
    }[page.section];
    const sameSection = pages.filter((item) => item.id !== page.id
      && item.section === page.section
      && isIndexableSeoPage(item)
      && (page.section !== "Беспроводное подключение" || wirelessTopicGroup(item.id) === wirelessTopicGroup(page.id)));
    if (["Саундбары и звук", "Беспроводное подключение", "HDMI и кабели"].includes(page.section)) {
      const terms = relatedTitleTerms(page.h1);
      const score = (item) => [...relatedTitleTerms(item.h1)].filter((term) => terms.has(term)).length;
      sameSection.sort((left, right) => score(right) - score(left));
    }
    const hub = pages.find((item) => item.id === hubId && isIndexableSeoPage(item));
    const related = sameSection.slice(0, Math.max(0, limit - (hub ? 1 : 0)));
    return hub && hub.id !== page.id && !related.some((item) => item.id === hub.id)
      ? [...related, hub] : related;
  }
  // Add contextual incoming links without replacing the established topic graph.
  const additions = UNIVERSE_GROUPS.filter((group) => group.includes(page.id)).flatMap((group) => group.filter((id) => UNIVERSE_PAGE_IDS.includes(id)));
  const preferred = [...new Set([...additions, ...preferredRelatedIds(page.id)])];
  return pages
    .filter((item) => item.id !== page.id && isIndexableSeoPage(item))
    .map((item, index) => ({
      item,
      index,
      score: preferred.includes(item.id)
        ? preferred.indexOf(item.id)
        : preferred.length + (item.kind === page.kind ? 0 : 1),
    }))
    .sort((left, right) => left.score - right.score || left.index - right.index)
    .slice(0, limit)
    .map(({ item }) => item);
}

export function getModelContextPages(model, pages) {
  if (!model) return [];

  const candidates = [
    {
      id: "tv-dimensions",
      label: "Сверить размеры экрана и корпуса",
    },
    {
      id: "wall-planner",
      label: "Примерить телевизор на стене",
    },
    {
      id: "vesa",
      label: "VESA по модели и ручная проверка",
    },
    {
      id: `brand-${String(model.brand ?? "").trim().toLocaleLowerCase("ru-RU")}`,
      label: `Кронштейны для телевизоров ${model.brand}`,
    },
    {
      id: `diagonal-${Number(model.diagonal_inches)}`,
      label: `Кронштейны для телевизоров ${Number(model.diagonal_inches)}″`,
    },
  ];
  for (const page of pages) {
    if (page.guide?.steps?.some((step) => step.model_id === model.id)) {
      candidates.unshift({ id: page.id, label: page.h1 });
    }
  }
  if (model.wall_mount_screws?.groups?.length) {
    candidates.push({
      id: "tv-mount-screws",
      label: "Винты VESA по точной модели",
    });
  }
  if (!model.wall_mount_screws?.vesa_conflict) {
    candidates.push({
      id: `vesa-${model.vesa_width_mm}x${model.vesa_height_mm}`,
      label: `Модели с VESA ${model.vesa_width_mm}×${model.vesa_height_mm}`,
    });
  }

  return candidates.flatMap((candidate) => {
    const page = pages.find((item) => item.id === candidate.id && isIndexableSeoPage(item));
    return page ? [{ ...candidate, path: page.path }] : [];
  });
}

function preferredRelatedIds(pageId) {
  if (pageId === "vesa") return ["monitor-mount", "vesa-size", "tv-model-lookup", "tv-mount-screws", "wall-mounted-tv", "how-to-find-vesa"];
  if (pageId === "how-to-find-vesa") return ["monitor-mount", "tv-mount-screws", "vesa", "vesa-200x200", "vesa-300x200"];
  const universe = UNIVERSE_GROUPS.find((group) => group.includes(pageId));
  if (universe && UNIVERSE_PAGE_IDS.includes(pageId)) return universe.filter((id) => id !== pageId);
  if (pageId === "tv-mount-screws") {
    return [
      "vesa",
      "how-to-find-vesa",
      "mounting-map",
      "wall-mounted-tv",
      "buy-tv-mount",
      "fixed-mount",
    ];
  }
  if (pageId.startsWith("mount-brand-")) {
    return [
      "buy-tv-mount",
      "extendable-mount",
      "full-motion-mount",
      "tilt-mount",
      "mount-brand-onkron",
      "mount-brand-kromax",
      "mount-brand-holder",
      "mount-brand-itechmount",
      "mount-brand-godoo",
    ];
  }
  if (pageId.startsWith("brand-")) {
    return [
      "diagonal-50",
      "diagonal-55",
      "diagonal-75",
      "vesa-300x300",
      "vesa-400x400",
      "brand-lg",
      "brand-samsung",
      "brand-hisense",
      "brand-tcl",
      "brand-xiaomi",
    ];
  }
  if (pageId.startsWith("diagonal-")) {
    return [
      "tv-dimensions",
      "buy-tv-mount",
      "mounting-height",
      "vesa",
      "brand-lg",
      "brand-samsung",
      "brand-hisense",
      "brand-tcl",
      "brand-xiaomi",
    ];
  }
  if (pageId === "vesa-100x100") {
    return [
      "selection-choose",
      "tv-mount-screws",
      "how-to-find-vesa",
      "vesa",
      "mobile-tv-stand",
      "buy-tv-mount",
    ];
  }
  if (/^vesa-\d+x\d+$/i.test(pageId)) {
    return [
      "vesa",
      "how-to-find-vesa",
      "buy-tv-mount",
      "diagonal-50",
      "diagonal-55",
      "diagonal-75",
      "brand-lg",
      "brand-samsung",
    ];
  }

  const groups = {
    "phone-hotspot": ["offline-tv", "tv-no-internet", "tv-internet-setup", "phone-to-tv"],
    "offline-tv": ["phone-hotspot", "digital-channels", "tv-usb-not-seen", "laptop-to-tv"],
    "universal-remote": ["tv-remote-not-working", "tv-bluetooth-remote-pairing", "phone-tv-remote"],
    "usb-video-codec": ["tv-usb-not-seen", "tv-usb-file-system", "tv-usb-video-subtitles", "tv-audio-track-language"],
    "tv-dlna": ["laptop-to-tv", "phone-to-tv", "tv-no-internet", "smart-tv-setup"],
    "tv-usb-recording": ["digital-channels", "tv-usb-file-system", "tv-usb-not-seen", "tv-antenna-connect"],
    "tv-channel-order": ["digital-channels", "tv-antenna-connect", "digital-box-connect", "tv-remote-not-working"],
    "tv-hdmi-cec": ["soundbar-to-tv", "tv-arc-no-sound", "game-console-to-tv", "smart-tv-box"],
    "tv-airplay-failure": ["phone-to-tv", "tv-no-internet", "tv-internet-setup", "smart-tv-setup"],
    "tv-transport": ["remove-tv-from-mount", "wall-mounted-tv", "tv-purchase-checklist", "screen-cleaning"],
    "tv-cam-module": ["digital-channels", "tv-antenna-connect", "digital-box-connect", "tv-no-signal"],
    "tv-pin-reset": ["tv-factory-reset", "tv-model-lookup", "tv-remote-not-working", "tv-restart"],
    "tv-arc-no-sound": ["soundbar-to-tv", "tv-hdmi-cec", "tv-no-sound", "tv-audio-video-sync"],
    "tv-wifi-limited": ["tv-no-internet", "tv-internet-setup", "phone-hotspot", "smart-tv-setup"],
    "tv-safe-mode-exit": ["tv-restart", "tv-store-mode", "tv-freezes", "tv-factory-reset"],
    "tv-hdmi-laptop-not-detected": ["laptop-to-tv", "tv-no-signal", "hdmi-cable-checker", "tv-hdmi-overscan"],
    "tv-ten-digital-channels": ["digital-channels", "tv-antenna-connect", "digital-box-connect", "tv-no-signal"],
    "tv-pickup-point-check": ["tv-purchase-checklist", "dead-pixel-test", "tv-model-lookup", "tv-transport"],
    "tv-color-distortion": ["picture-setup", "tv-dark-screen", "tv-hdmi-overscan"],
    "tv-audio-noise": ["tv-no-sound", "soundbar-to-tv", "tv-arc-no-sound"],
    "tv-half-screen-dark": ["tv-dark-screen", "tv-screen-uniformity", "picture-setup"],
    "tv-teletext-captions": ["tv-disable-subtitles", "digital-channels", "youtube-tv-subtitles", "tv-usb-video-subtitles"],
    "youtube-tv-subtitles": ["tv-disable-subtitles", "tv-youtube-recovery", "tv-teletext-captions", "tv-usb-video-subtitles"],
    "tv-audio-track-language": ["tv-no-sound", "tv-antenna-connect", "digital-channels", "tv-usb-video-subtitles"],
    "tv-eco-mode-dimming": ["tv-dark-screen", "picture-setup", "tv-turns-off", "tv-energy-consumption"],
    "tv-boot-loop": ["tv-wont-turn-on", "tv-restart", "tv-freezes", "tv-firmware-update"],
    "tv-usb-file-system": ["tv-usb-not-seen", "tv-usb-video-subtitles", "tv-usb-expand-storage", "tv-firmware-update"],
    "tv-voice-remote-search": ["tv-bluetooth-remote-pairing", "tv-remote-not-working", "tv-microphone", "tv-no-internet"],
    "tv-hdmi-overscan": ["tv-aspect-ratio", "laptop-to-tv", "tv-no-signal", "picture-setup"],
    "tv-screen-uniformity": ["dead-pixel-test", "tv-dark-screen", "picture-setup", "tv-purchase-checklist"],
    "tv-audio-video-sync": ["soundbar-to-tv", "tv-no-sound", "tv-headphones", "tv-speakers"],
    "tv-usb-video-subtitles": ["tv-disable-subtitles", "tv-usb-file-system", "tv-audio-track-language", "youtube-tv-subtitles"],
    "tv-bluetooth-remote-pairing": ["universal-remote", "tv-voice-remote-search", "tv-remote-not-working", "tv-bluetooth-setup", "phone-tv-remote"],
    "tv-motion-smoothing": ["picture-setup", "tv-game-mode", "tv-120hz-enable", "tv-hdmi-overscan"],
    "tv-usb-expand-storage": ["tv-storage-cleanup", "tv-usb-file-system", "tv-app-install", "tv-usb-not-seen"],
    "tv-wont-turn-on": ["tv-freezes", "tv-remote-not-working", "tv-turns-off", "tv-dark-screen", "tv-model-lookup", "tv-firmware-update"],
    "tv-antenna-connect": ["digital-channels", "digital-box-connect", "tv-no-signal", "tv-model-lookup", "tv-aspect-ratio", "smart-tv-box"],
    "tv-freezes": ["tv-wont-turn-on", "tv-factory-reset", "tv-firmware-update", "tv-app-install", "tv-remote-not-working", "tv-no-internet"],
    "digital-box-connect": ["smart-tv-box", "tv-antenna-connect", "tv-no-signal", "digital-channels", "game-console-to-tv", "tv-aspect-ratio"],
    "tv-dark-screen": ["tv-half-screen-dark", "tv-sound-no-picture", "picture-setup", "tv-aspect-ratio", "tv-no-signal", "tv-wont-turn-on", "screen-cleaning"],
    "tv-storage-cleanup": ["tv-app-install", "tv-freezes", "tv-firmware-update", "tv-factory-reset", "tv-no-internet", "tv-model-lookup"],
    "phone-tv-remote": ["tv-remote-not-working", "phone-to-tv", "tv-no-internet", "tv-model-lookup", "tv-app-install", "tv-no-signal"],
    "game-console-to-tv": ["tv-no-signal", "picture-setup", "smart-tv-box", "tv-aspect-ratio", "soundbar-to-tv", "digital-box-connect"],
    "tv-model-lookup": ["model-year-decoder", "tv-purchase-checklist", "vesa", "tv-mount-screws", "tv-firmware-update", "tv-app-install", "tv-wont-turn-on", "buy-tv-mount"],
    "tv-aspect-ratio": ["tv-flicker", "picture-setup", "tv-dark-screen", "tv-no-signal", "game-console-to-tv", "tv-dimensions", "viewing-distance"],
    "tv-internet-setup": ["phone-hotspot", "offline-tv", "smart-tv-setup", "tv-alice-connect", "tv-browser-install", "tv-no-internet", "tv-restart", "tv-app-install"],
    "tv-alice-connect": ["tv-internet-setup", "smart-tv-setup", "smart-tv-box", "tv-bluetooth-setup", "tv-remote-not-working", "tv-app-install"],
    "tv-restart": ["smart-tv-setup", "tv-internet-setup", "tv-factory-reset", "tv-freezes", "tv-firmware-update", "tv-wont-turn-on"],
    "tv-bluetooth-setup": ["tv-headphones", "tv-speakers", "soundbar-to-tv", "smart-tv-setup", "tv-internet-setup", "tv-model-lookup"],
    "smart-tv-setup": ["tv-store-mode", "tv-internet-setup", "tv-alice-connect", "tv-browser-install", "tv-app-install", "tv-firmware-update", "tv-without-mount"],
    "camera-to-tv": ["dvd-to-tv", "tv-no-signal", "hdmi-cable-checker", "smart-tv-setup", "tv-hdr-enable", "selection-choose"],
    "dvd-to-tv": ["camera-to-tv", "tv-no-signal", "hdmi-cable-checker", "tv-aspect-ratio", "smart-tv-box", "smart-tv-setup"],
    "tv-browser-install": ["smart-tv-setup", "tv-internet-setup", "tv-app-install", "tv-storage-cleanup", "tv-keyboard-mouse", "tv-youtube-recovery"],
    "tv-without-mount": ["selection-choose", "wall-mounted-tv", "mobile-tv-stand", "vesa", "tv-mount-screws", "tv-installation-cost"],
    "tv-hdr-enable": ["picture-setup", "tv-game-mode", "hdmi-cable-checker", "tv-no-signal", "smart-tv-setup", "camera-to-tv"],
    "tv-over-fireplace": ["tv-over-radiator", "tv-wall-niche", "mounting-height", "wall-planner", "mounting-map", "selection-choose"],
    "tv-over-radiator": ["tv-over-fireplace", "tv-wall-niche", "wall-planner", "mounting-height", "selection-choose", "wall-mounted-tv"],
    "tv-wall-niche": ["tv-dimensions", "wall-planner", "mounting-map", "wall-mounted-tv", "selection-choose", "mounting-height"],
    "tv-without-drilling": ["mobile-tv-stand", "tv-without-mount", "selection-choose", "wall-material-check", "wall-mounted-tv", "tv-wall-fasteners"],
    "wall-material-check": ["tv-wooden-wall", "tv-wall-fasteners", "wall-mounted-tv", "mounting-map", "tv-without-drilling", "selection-choose", "tv-mount-level"],
    "tv-mount-level": ["mounting-map", "wall-mounted-tv", "selection-choose", "wall-material-check", "tv-wall-fasteners", "tv-wall-niche"],
    "tv-4k-enable": ["tv-resolution-check", "tv-120hz-enable", "tv-hdr-enable", "picture-setup", "hdmi-cable-checker", "tv-model-lookup"],
    "tv-store-mode": ["smart-tv-setup", "picture-setup", "tv-model-lookup", "tv-factory-reset", "tv-app-install", "tv-safe-mode-exit", "tv-4k-enable"],
    "tv-resolution-check": ["tv-4k-enable", "tv-120hz-enable", "tv-hdr-enable", "picture-setup", "tv-model-lookup", "hdmi-cable-checker"],
    "tv-120hz-enable": ["tv-4k-enable", "tv-resolution-check", "tv-hdr-enable", "tv-game-mode", "hdmi-cable-checker", "tv-model-lookup"],
    "tv-no-signal": ["hdmi-cable-checker", "tv-sound-no-picture", "digital-channels", "laptop-to-tv", "phone-to-tv", "tv-hdmi-laptop-not-detected", "tv-no-internet", "tv-turns-off"],
    "tv-sound-no-picture": ["tv-no-signal", "picture-setup", "tv-no-sound", "tv-turns-off", "tv-remote-not-working", "laptop-to-tv"],
    "tv-no-sound": ["tv-audio-noise", "tv-speakers", "tv-headphones", "soundbar-to-tv", "tv-sound-no-picture", "tv-no-signal", "tv-remote-not-working", "tv-turns-off"],
    "tv-remote-not-working": ["phone-tv-remote", "tv-no-sound", "tv-sound-no-picture", "tv-no-signal", "tv-turns-off", "digital-channels"],
    "tv-turns-off": ["tv-energy-consumption", "tv-no-internet", "tv-no-signal", "tv-sound-no-picture", "tv-no-sound", "picture-setup"],
    "tv-no-internet": ["tv-usb-not-seen", "tv-wifi-limited", "smart-tv-box", "digital-channels", "tv-no-signal", "phone-to-tv", "laptop-to-tv", "tv-turns-off"],
    "tv-usb-not-seen": ["tv-no-internet", "tv-no-signal", "laptop-to-tv", "phone-to-tv", "tv-remote-not-working", "digital-channels"],
    "phone-to-tv": ["laptop-to-tv", "tv-no-signal", "tv-no-internet", "tv-usb-not-seen", "smart-tv-box", "picture-setup", "tv-dimensions"],
    "laptop-to-tv": ["tv-no-signal", "phone-to-tv", "tv-no-internet", "tv-usb-not-seen", "tv-hdmi-laptop-not-detected", "picture-setup", "digital-channels"],
    "digital-channels": ["tv-antenna-connect", "digital-box-connect", "tv-no-signal", "tv-no-internet", "picture-setup", "tv-ten-digital-channels", "laptop-to-tv", "phone-to-tv"],
    "picture-setup": ["tv-flicker", "dead-pixel-test", "tv-game-mode", "tv-energy-consumption", "screen-cleaning", "tv-color-distortion", "tv-aspect-ratio", "tv-dark-screen", "viewing-distance", "tv-dimensions", "wall-planner", "tv-no-signal"],
    "soundbar-to-tv": ["tv-speakers", "tv-no-sound", "tv-no-signal", "picture-setup", "tv-sound-no-picture", "smart-tv-box"],
    "screen-cleaning": ["picture-setup", "tv-sound-no-picture", "tv-turns-off", "tv-no-sound", "wall-planner", "soundbar-to-tv"],
    "smart-tv-box": ["digital-box-connect", "game-console-to-tv", "tv-no-signal", "tv-no-internet", "phone-to-tv", "digital-channels", "soundbar-to-tv"],
    "tv-speakers": ["soundbar-to-tv", "tv-headphones", "tv-no-sound", "smart-tv-box", "picture-setup", "tv-no-signal"],
    "tv-headphones": ["tv-speakers", "soundbar-to-tv", "tv-no-sound", "tv-no-internet", "smart-tv-box", "tv-remote-not-working"],
    "tv-energy-consumption": ["tv-turns-off", "picture-setup", "tv-dimensions", "viewing-distance", "smart-tv-box", "screen-cleaning"],
    "tv-firmware-update": ["tv-app-install", "tv-factory-reset", "tv-no-internet", "tv-turns-off", "tv-remote-not-working", "smart-tv-box"],
    "tv-app-install": ["tv-storage-cleanup", "tv-no-internet", "tv-firmware-update", "smart-tv-box", "tv-factory-reset", "phone-to-tv"],
    "tv-factory-reset": ["tv-firmware-update", "tv-app-install", "tv-turns-off", "tv-no-internet", "tv-remote-not-working", "picture-setup"],
    "remove-tv-from-mount": ["ceiling-tv-mount", "tv-installation-cost", "tv-wall-fasteners", "wall-mounted-tv", "selection-choose", "mounting-map"],
    "ceiling-tv-mount": ["tv-device-shelf", "mobile-tv-stand", "corner-tv-mount", "selection-choose", "mounting-height", "buy-tv-mount"],
    "tv-device-shelf": ["tv-wall-fasteners", "soundbar-mount", "hide-tv-wires", "wires-cable-channel", "tv-wall-gap", "selection-choose"],
    "tv-wall-fasteners": ["mobile-tv-stand", "tv-mount-screws", "wall-concrete-dowel", "wall-drywall-how", "wall-aerated-how", "selection-choose"],
    "mobile-tv-stand": ["vesa-100x100", "ceiling-tv-mount", "selection-choose", "vesa", "tv-dimensions", "viewing-distance"],
    "soundbar-mount": ["tv-device-shelf", "soundbar-to-tv", "tv-wall-gap", "hide-tv-wires", "wall-planner", "selection-choose"],
    "corner-tv-mount": ["soundbar-mount", "tv-wall-gap", "full-motion-mount", "extendable-mount", "wall-planner", "selection-choose"],
    "tv-wall-gap": ["slim-tv-mount", "corner-tv-mount", "tv-device-shelf", "fixed-mount", "full-motion-mount", "tv-zone-sockets", "selection-choose"],
    "tv-installation-cost": ["remove-tv-from-mount", "tv-wall-gap", "tv-wall-fasteners", "mounting-map", "wall-drywall-how", "selection-choose"],
    "wall-mounted-tv": ["selection-choose", "wall-drywall-how", "wall-concrete-dowel", "wall-aerated-how", "wall-planner", "mounting-map", "tv-zone-sockets", "vesa", "full-motion-mount", "mounting-height", "viewing-distance"],
    "wall-planner": ["tv-dimensions", "mounting-height", "mounting-map", "tv-zone-sockets", "viewing-distance", "wall-mounted-tv"],
    "tv-youtube-recovery": ["tv-keyboard-mouse", "tv-no-internet", "tv-app-install", "tv-storage-cleanup", "tv-firmware-update", "phone-to-tv", "tv-factory-reset"],
    "tv-flicker": ["picture-setup", "dead-pixel-test", "tv-dark-screen", "tv-aspect-ratio", "tv-sound-no-picture", "tv-firmware-update"],
    "tv-disable-subtitles": ["tv-disable-voice", "tv-aspect-ratio", "digital-channels", "smart-tv-box", "tv-model-lookup", "tv-app-install"],
    "tv-disable-voice": ["tv-disable-subtitles", "tv-remote-not-working", "tv-model-lookup", "tv-app-install", "tv-no-sound", "phone-tv-remote"],
    "tv-keyboard-mouse": ["tv-youtube-recovery", "tv-microphone", "phone-tv-remote", "tv-remote-not-working", "tv-app-install", "smart-tv-box", "tv-no-internet", "tv-model-lookup"],
    "tv-microphone": ["tv-keyboard-mouse", "tv-speakers", "soundbar-to-tv", "tv-no-sound", "tv-headphones", "smart-tv-box", "tv-model-lookup"],
    "hide-tv-wires": ["wires-cable-channel", "wall-planner", "mounting-map", "tv-zone-sockets", "wall-mounted-tv", "full-motion-mount", "mounting-height"],
    "dead-pixel-test": ["tv-purchase-checklist", "tv-flicker", "picture-setup", "screen-cleaning", "tv-dark-screen", "tv-aspect-ratio"],
    "tv-purchase-checklist": ["dead-pixel-test", "hide-tv-wires", "tv-model-lookup", "vesa", "tv-mount-screws", "tv-pickup-point-check", "tv-dimensions", "wall-planner"],
    "tv-game-mode": ["game-console-to-tv", "picture-setup", "tv-aspect-ratio", "tv-no-signal", "soundbar-to-tv", "tv-flicker"],
    "tv-dimensions": ["diagonal-85", "wall-planner", "viewing-distance", "diagonal-43", "diagonal-55", "diagonal-65", "mounting-height"],
    "mounting-map": ["tv-mount-screws", "tv-zone-sockets", "wall-mounted-tv", "mounting-height", "vesa", "how-to-find-vesa"],
    "tv-zone-sockets": ["mounting-map", "wall-mounted-tv", "mounting-height", "vesa"],
    vesa: ["vesa-size", "vesa-600x400", "tv-model-lookup", "tv-mount-screws", "wall-mounted-tv", "how-to-find-vesa"],
    "fixed-mount": ["slim-tv-mount", "buy-tv-mount", "mount-brand-onkron", "wall-mounted-tv", "tilt-mount", "full-motion-mount", "mounting-height"],
    "tilt-mount": ["buy-tv-mount", "mount-brand-onkron", "mounting-height", "mounting-map", "wall-mounted-tv", "fixed-mount"],
    "full-motion-mount": ["extendable-mount", "buy-tv-mount", "mount-brand-onkron", "wall-mounted-tv", "fixed-mount", "tilt-mount"],
    "buy-tv-mount": ["wall-mounted-tv", "extendable-mount", "mount-brand-onkron", "vesa", "fixed-mount", "tilt-mount"],
    "extendable-mount": ["buy-tv-mount", "full-motion-mount", "wall-mounted-tv", "mount-brand-onkron", "vesa", "mounting-map"],
    "how-to-find-vesa": ["tv-mount-screws", "vesa", "vesa-200x200", "vesa-300x200"],
    "mounting-height": ["mounting-map", "tilt-mount", "tv-zone-sockets", "wall-mounted-tv", "viewing-distance", "diagonal-55"],
    "viewing-distance": ["tv-dimensions", "mounting-height", "diagonal-55", "full-motion-mount"],
  };
  return groups[pageId] ?? ["vesa", "how-to-find-vesa", "mounting-height"];
}
