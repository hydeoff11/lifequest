import { useState } from "react";
import { NotebookPen } from "lucide-react";
import { formatLong, shiftISO, toISO } from "../lib/journal";
import { useStore } from "../lib/store";
import { MOODS } from "./Today";

export default function Diary() {
  const { state, upsertEntry, entryFor } = useStore();
  const today = toISO();
  const [selected, setSelected] = useState(today);
  const entry = entryFor(selected);
  const canGoFuture = selected < today;

  // últimos 30 dias com algum registro, mais o dia selecionado
  const days = Array.from({ length: 30 }, (_, i) => shiftISO(today, -i));
  const recorded = new Set(state.entries.map((e) => e.date));

  const setField = (field) => (e) => upsertEntry(selected, { [field]: e.target.value });

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold text-stone-900">Diário</h1>
        <p className="text-sm text-stone-500">Seu histórico dia a dia.</p>
      </header>

      <div className="flex items-center justify-between">
        <button
          onClick={() => setSelected(shiftISO(selected, -1))}
          className="rounded-lg border border-stone-200 bg-white px-3 py-1.5 text-sm hover:bg-stone-50"
        >
          ← Anterior
        </button>
        <span className="text-sm font-medium text-stone-700">{formatLong(selected)}</span>
        <button
          onClick={() => canGoFuture && setSelected(shiftISO(selected, 1))}
          disabled={!canGoFuture}
          className="rounded-lg border border-stone-200 bg-white px-3 py-1.5 text-sm hover:bg-stone-50 disabled:opacity-40"
        >
          Próximo →
        </button>
      </div>

      <section className="rounded-xl border border-stone-200 bg-white p-4">
        <h2 className="mb-3 text-sm font-medium text-stone-700">Humor do dia</h2>
        <div className="flex flex-wrap gap-2">
          {MOODS.map((m) => (
            <button
              key={m.id}
              onClick={() => upsertEntry(selected, { mood: entry?.mood === m.id ? null : m.id })}
              className={`flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm transition ${
                entry?.mood === m.id
                  ? "border-stone-900 bg-stone-900 text-white"
                  : "border-stone-200 bg-white text-stone-700 hover:border-stone-400"
              }`}
            >
              <span className={`h-2.5 w-2.5 rounded-full ${m.color}`} />
              {m.label}
            </button>
          ))}
        </div>
      </section>

      <section className="rounded-xl border border-stone-200 bg-white p-4">
        <h2 className="mb-3 flex items-center gap-2 text-sm font-medium text-stone-700">
          <NotebookPen size={15} /> Registro
        </h2>
        <div className="space-y-3">
          <textarea
            value={entry?.did || ""}
            onChange={setField("did")}
            rows={4}
            placeholder="O que eu fiz neste dia..."
            className="w-full rounded-lg border border-stone-200 px-3 py-2 text-sm outline-none focus:border-stone-400"
          />
          <textarea
            value={entry?.note || ""}
            onChange={setField("note")}
            rows={3}
            placeholder="Anotação..."
            className="w-full rounded-lg border border-stone-200 px-3 py-2 text-sm outline-none focus:border-stone-400"
          />
        </div>
      </section>

      <section>
        <h2 className="mb-2 text-sm font-medium text-stone-700">Dias com registro</h2>
        <div className="grid grid-cols-5 gap-1.5 sm:grid-cols-10">
          {days.filter((d) => recorded.has(d) || d === selected).map((d) => {
            const e = entryFor(d);
            const mood = MOODS.find((m) => m.id === e?.mood);
            return (
              <button
                key={d}
                onClick={() => setSelected(d)}
                title={formatLong(d)}
                className={`flex h-10 flex-col items-center justify-center rounded-lg border text-xs transition ${
                  d === selected
                    ? "border-stone-900 bg-stone-900 text-white"
                    : "border-stone-200 bg-white text-stone-600 hover:border-stone-400"
                }`}
              >
                <span>{d.slice(8)}/{d.slice(5, 7)}</span>
                {mood && <span className={`mt-0.5 h-1.5 w-1.5 rounded-full ${mood.color}`} />}
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
