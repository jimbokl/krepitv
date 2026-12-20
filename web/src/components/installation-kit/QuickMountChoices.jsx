import { useEffect, useRef } from "react";
import { AffiliateLink } from "../AffiliateOffer.jsx";
import { useCompatibility } from "../../hooks/useCompatibility.js";
import { getAffiliatePresentation } from "../../lib/affiliateOffer.mjs";
import { quickMountChoices, uprightNote } from "../../lib/quickMountChoices.mjs";
import { emitKitStage } from "../../lib/installationKitInteraction.mjs";

const captions = {
  fixed: "Прямо перед диваном",
  tilt: "Экран выше уровня глаз",
  "full-motion": "Смотреть с разных сторон",
};
const motion = { fixed: "Без регулировки", tilt: "Наклон", "full-motion": "Поворот и наклон" };

export function QuickMountChoices({ model, catalog }) {
  const { status, matches } = useCompatibility(model, catalog.mounts);
  const choices = quickMountChoices(model, matches, catalog.affiliateOffers);
  const lastStage = useRef(null);
  const stage = status === "error" ? "match_error"
    : status !== "ready" ? null
    : !choices.length ? "no_match"
    : choices.some(row => row.offer) ? "offers_ready" : "matches_only";

  useEffect(() => {
    if (stage && lastStage.current !== stage) {
      lastStage.current = stage;
      emitKitStage(window, stage);
    }
  }, [stage]);

  if (status === "error") return <p role="alert">Не удалось проверить кронштейны. <a className="text-action underline" href={`/modeli/${model.id}/`}>Открыть карточку телевизора</a></p>;
  if (status !== "ready") return <p role="status">Сверяем отверстия, диагональ и нагрузку…</p>;
  if (!choices.length) return <p role="status">Для этой модели пока нет подтверждённого варианта.</p>;

  return <QuickMountList model={model} choices={choices} />;
}

export function QuickMountList({ model, choices }) {
  const upright = uprightNote(model);
  return (
    <section className="mt-5 border-t-2 border-ink pt-4" data-quick-mounts="true" aria-labelledby="quick-mounts-title">
      <h2 className="font-display text-2xl font-extrabold" id="quick-mounts-title">Кронштейны для {model.title}</h2>
      <p className="mt-1 text-sm leading-relaxed text-muted">
        Проверили диагональ {model.diagonal_inches}″, отверстия {model.vesa_width_mm}×{model.vesa_height_mm} мм и нагрузку с запасом 25%. Стену и винты проверьте отдельно.
      </p>
      {upright ? <p className="mt-1 text-sm font-semibold">{upright}</p> : null}
      <ul className="mt-3 divide-y divide-line border-b border-line">
        {choices.map(({ mount, offer }) => {
          const ad = offer && getAffiliatePresentation(offer);
          return (
            <li className="grid gap-3 py-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center" key={mount.id}>
              <div>
                <h3 className="font-display text-xl font-bold">{captions[mount.mechanism]}</h3>
                <p className="mt-1 text-sm">{upright && mount.mechanism === "full-motion" ? "Поворот без наклона" : motion[mount.mechanism]} · От стены {mount.wall_distance_min_mm} мм · До {mount.max_load_kg.toLocaleString("ru-RU")} кг</p>
                <a className="mt-1 inline-block font-semibold text-action underline underline-offset-4" href={offer?.page_path ?? `/kronshteyny/${mount.id}/`}>{mount.title}</a>
              </div>
              {ad ? (
                <div className="sm:text-right">
                  <AffiliateLink className="primary-button w-full justify-center sm:w-auto" offer={offer}>Открыть на Яндекс Маркете</AffiliateLink>
                  <p className="mt-1 max-w-xs text-xs text-muted">{ad.notice ?? ad.label}</p>
                </div>
              ) : null}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
