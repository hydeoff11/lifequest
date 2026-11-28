import { useState } from "react";
import { Check, Flame, NotebookPen, Plus, Target } from "lucide-react";
import { formatLong, toISO } from "../lib/journal";
import { useStore } from "../lib/store";

export const MOODS = [
  { id: "radiante", label: "Radiante", color: "bg-yellow-400" },
  { id: "bem", label: "Bem", color: "bg-green-500" },
  { id: "neutro", label: "Neutro", color: "bg-stone-400" },
  { id: "baixo", label: "Baixo", color: "bg-blue-500" },
  { id: "dificil", label: "Difícil", color: "bg-red-500" },
];

export default function Today() {
  const { state, toggleCheck, isChecked, upsertEntry, entryFor, addHabit } = useStore();
  const today = toISO();
  const entry = entryFor(today);
  const [habitName, setHabitName] = useState("");

  const activeHabits = state.habits.filter((h) => h.active);
  const doneCount = activeHabits.filter((h) => isChecked(h.id, today)).length;
  const upcomingPlans = state.plans
    .filter((p) => !p.done)
    .sort((a, b) => (a.due || "9999").localeCompare(b.due || "9999"))
    .slice(0, 4);

  const setMood = (mood) => upsertEntry(today, { mood });
  const setField = (field) => (e) => upsertEntry(today, { [field]: e.target.value });

  const submitHabit = (e) => {
    e.preventDefault();
    if (!habitName.trim()) return;
    addHabit(habitName);
    setHabitName("");
  };

  return (
    <div className="space-y-6">
      <header>
        <p className="text-sm text-stone-500">{formatLong(today)}</p>
        <h1 className="text-2xl font-semibold text-stone-900">Hoje</h1>
      </header>

      <section className="rounded-xl border border-stone-200 bg-white p-4">
        <h2 className="mb-3 text-sm font-medium text-stone-700">Como foi seu dia?</h2>
        <div className="flex flex-wrap gap-2">
          {MOODS.map((m) => (
            <button
              key={m.id}
              onClick={() => setMood(m.id)}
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
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-medium text-stone-700">Hábitos de hoje</h2>
          <span className="text-xs text-stone-500">
            {doneCount}/{activeHabits.length}
          </span>
        </div>
        {activeHabits.length === 0 && (
          <form onSubmit={submitHabit} className="flex gap-2">
            <input
              value={habitName}
              onChange={(e) => setHabitName(e.target.value)}
              placeholder="Ex: ler 20 min, treinar..."
              className="flex-1 rounded-lg border border-stone-200 px-3 py-2 text-sm outline-none focus:border-stone-400"
            />
            <button className="rounded-lg bg-stone-900 px-3 py-2 text-sm text-white">
              <Plus size={16} />
            </button>
          </form>
        )}
        <ul className="space-y-1">
          {activeHabits.map((h) => {
            const checked = isChecked(h.id, today);
            return (
              <li key={h.id}>
                <button
                  onClick={() => toggleCheck(h.id, today)}
                  className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm transition ${
                    checked ? "bg-emerald-50 text-emerald-800" : "hover:bg-stone-50"
                  }`}
                >
                  <span
                    className={`flex h-5 w-5 items-center justify-center rounded-md border ${
                      checked ? "border-emerald-600 bg-emerald-600 text-white" : "border-stone-300"
                    }`}
                  >
                    {checked && <Check size={13} />}
                  </span>
                  <span className={checked ? "line-through opacity-70" : ""}>{h.name}</span>
                </button>
              </li>
            );
          })}
        </ul>
        {activeHabits.length > 0 && (
          <form onSubmit={submitHabit} className="mt-3 flex gap-2">
            <input
              value={habitName}
              onChange={(e) => setHabitName(e.target.value)}
              placeholder="Adicionar hábito..."
              className="flex-1 rounded-lg border border-stone-200 px-3 py-2 text-sm outline-none focus:border-stone-400"
            />
            <button className="rounded-lg border border-stone-200 px-3 py-2 text-sm text-stone-600 hover:bg-stone-50">
              <Plus size={16} />
            </button>
          </form>
        )}
      </section>

      <section className="rounded-xl border border-stone-200 bg-white p-4">
        <h2 className="mb-3 flex items-center gap-2 text-sm font-medium text-stone-700">
          <NotebookPen size={15} /> Diário de hoje
        </h2>
        <div className="space-y-3">
          <div>
            <label className="mb-1 block text-xs text-stone-500">O que eu fiz hoje</label>
            <textarea
              value={entry?.did || ""}
              onChange={setField("did")}
              rows={3}
              placeholder="Escreva livremente..."
              className="w-full rounded-lg border border-stone-200 px-3 py-2 text-sm outline-none focus:border-stone-400"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-stone-500">Anotação</label>
            <textarea
              value={entry?.note || ""}
              onChange={setField("note")}
              rows={2}
              placeholder="Lembretes, ideias, o que preciso fazer..."
              className="w-full rounded-lg border border-stone-200 px-3 py-2 text-sm outline-none focus:border-stone-400"
            />
          </div>
        </div>
      </section>

      {upcomingPlans.length > 0 && (
        <section className="rounded-xl border border-stone-200 bg-white p-4">
          <h2 className="mb-3 flex items-center gap-2 text-sm font-medium text-stone-700">
            <Target size={15} /> Próximos planos
          </h2>
          <ul className="space-y-1">
            {upcomingPlans.map((p) => (
              <li key={p.id} className="flex items-center justify-between text-sm">
                <span>{p.title}</span>
                <span className="text-xs text-stone-500">{p.due || "sem data"}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {state.habits.some((h) => isChecked(h.id, today)) && (
        <p className="flex items-center gap-1.5 text-xs text-stone-400">
          <Flame size={12} /> Sequência registrada automaticamente a cada dia completado.
        </p>
      )}
    </div>
  );
}
