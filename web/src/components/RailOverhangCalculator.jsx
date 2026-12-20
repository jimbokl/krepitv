import { useState } from "react";
import { loadEngine } from "../lib/catalog.js";

export function RailOverhangCalculator() {
  const [result, setResult] = useState("");
  const [busy, setBusy] = useState(false);

  async function calculate(event) {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    setBusy(true);
    try {
      const engine = await loadEngine();
      setResult(engine.rail_overhang_mm(values.get("body"), values.get("rail")));
    } catch {
      setResult("Расчёт не загрузился. Вычтите первый размер из второго. Если получилось положительное число, это выступ в миллиметрах.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="mt-6 border-2 border-ink bg-white p-5" onSubmit={calculate} onChange={() => setResult("")}>
      <fieldset disabled={busy}>
        <legend className="font-display text-xl font-bold">От центра нижнего винта вниз</legend>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {[
            ["body", "До края корпуса, мм", "23,1"],
            ["rail", "До конца планки, мм", "30"],
          ].map(([name, label, example]) => (
            <label key={name} className="min-w-0 font-semibold">
              {label}
              <input required name={name} inputMode="decimal" placeholder={`Например, ${example}`}
                className="mt-2 block w-full border-2 border-ink p-3 focus:outline-action" />
            </label>
          ))}
        </div>
        <button type="submit" className="mt-5 min-h-12 bg-action px-5 py-3 font-display font-bold text-white focus-visible:outline-2">
          {busy ? "Считаем…" : "Рассчитать выступ"}
        </button>
      </fieldset>
      <output className="mt-4 block font-display text-xl font-bold" aria-live="polite">{result}</output>
      <p className="mt-2 text-sm text-muted">Это проверка видимости планки. Совместимость крепления проверьте отдельно.</p>
    </form>
  );
}
