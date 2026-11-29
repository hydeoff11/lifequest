import { useState } from "react";
import { Check, Flame, NotebookPen, Plus, Target, Trash2 } from "lucide-react";
import { formatLong, monthKey, toISO } from "../lib/journal";
import { MOODS, moodById } from "../lib/moods";
import { quoteOfTheDay } from "../lib/quotes";
import { useStore } from "../lib/store";

export default function Today() {
  const { state, toggleCheck, isChecked, upsertEntry, entryFor, addHabit, removeHabit, toggleGoal } = useStore();
  const today = toISO();
  const entry = entryFor(today);
  const [habitName, setHabitName] = useState("");

  const activeHabits = state.habits.filter((h) => h.active);
  const doneCount = activeHabits.filter((h) => isChecked(h.id, today)).length;
  const upcomingPlans = state.plans
    .filter((p) => !p.done)
    .sort((a, b) => (a.due || "9999").localeCompare(b.due || "9999"))
    .slice(0, 4);
  const todayGoals = state.goals.filter((g) => g.period === "dia" && g.target === today);
  const monthGoals = state.goals.filter((g) => g.period === "mes" && g.target === monthKey(today));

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
        <p className="text-sm text-soft">{formatLong(today)}</p>
        <h1 className="text-2xl font-semibold text-ink">Hoje</h1>
        <p className="mt-2 rounded-xl border border-line bg-card px-4 py-3 text-sm italic text-soft">
          “{quoteOfTheDay()}”
        </p>
      </header>

      <section className="rounded-xl border border-line bg-card p-4">
        <h2 className="mb-3 text-sm font-medium text-ink">Como foi seu dia?</h2>
        <div className="flex flex-wrap gap-2">
          {MOODS.map(({ id, label, Icon }) => (
            <button
              key={id}
              onClick={() => upsertEntry(today, { mood: entry?.mood === id ? null : id })}
              className={`flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm transition ${
                entry?.mood === id
                  ? "border-ink bg-ink text-app"
                  : "border-line bg-card text-ink hover:border-soft"
              }`}
            >
              <Icon size={14} />
              {label}
            </button>
          ))}
        </div>
      </section>

      {(todayGoals.length > 0 || monthGoals.length > 0) && (
        <section className="rounded-xl border border-line bg-card p-4">
          <h2 className="mb-3 text-sm font-medium text-ink">Objetivos</h2>
          <ul className="space-y-1.5">
            {todayGoals.map((g) => (
              <li key={g.id}>
                <button
                  onClick={() => toggleGoal(g.id)}
                  className="flex w-full items-center gap-3 rounded-lg px-2 py-1.5 text-left text-sm hover:bg-hover"
                >
                  <span
                    className={`flex h-5 w-5 items-center justify-center rounded-md border ${
                      g.done ? "border-emerald-600 bg-emerald-600 text-white" : "border-line"
                    }`}
                  >
                    {g.done && <Check size={13} />}
                  </span>
                  <span className={g.done ? "text-soft line-through" : "text-ink"}>{g.title}</span>
                  <span className="ml-auto text-[10px] uppercase tracking-wide text-soft">hoje</span>
                </button>
              </li>
            ))}
            {monthGoals.map((g) => (
              <li key={g.id}>
                <button
                  onClick={() => toggleGoal(g.id)}
                  className="flex w-full items-center gap-3 rounded-lg px-2 py-1.5 text-left text-sm hover:bg-hover"
                >
                  <span
                    className={`flex h-5 w-5 items-center justify-center rounded-md border ${
                      g.done ? "border-emerald-600 bg-emerald-600 text-white" : "border-line"
                    }`}
                  >
                    {g.done && <Check size={13} />}
                  </span>
                  <span className={g.done ? "text-soft line-through" : "text-ink"}>{g.title}</span>
                  <span className="ml-auto text-[10px] uppercase tracking-wide text-soft">mês</span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="rounded-xl border border-line bg-card p-4">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-medium text-ink">Hábitos de hoje</h2>
          <span className="text-xs text-soft">
            {doneCount}/{activeHabits.length}
          </span>
        </div>
        {activeHabits.length === 0 && (
          <form onSubmit={submitHabit} className="flex gap-2">
            <input
              value={habitName}
              onChange={(e) => setHabitName(e.target.value)}
              placeholder="Ex: ler 20 min, treinar..."
              className="flex-1 rounded-lg border border-line bg-app px-3 py-2 text-sm text-ink outline-none focus:border-soft"
            />
            <button className="rounded-lg bg-ink px-3 py-2 text-sm text-app">
              <Plus size={16} />
            </button>
          </form>
        )}
        <ul className="space-y-1">
          {activeHabits.map((h) => {
            const checked = isChecked(h.id, today);
            return (
              <li key={h.id} className="flex items-center gap-1">
                <button
                  onClick={() => toggleCheck(h.id, today)}
                  className={`flex flex-1 items-center gap-3 rounded-lg px-3 py-2 text-left text-sm transition ${
                    checked ? "bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200" : "hover:bg-hover"
                  }`}
                >
                  <span
                    className={`flex h-5 w-5 items-center justify-center rounded-md border ${
                      checked ? "border-emerald-600 bg-emerald-600 text-white" : "border-line"
                    }`}
                  >
                    {checked && <Check size={13} />}
                  </span>
                  <span className={checked ? "text-soft line-through" : "text-ink"}>{h.name}</span>
                </button>
                <button
                  onClick={() => removeHabit(h.id)}
                  title="Remover hábito"
                  className="shrink-0 rounded-lg p-1.5 text-soft/60 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40"
                >
                  <Trash2 size={14} />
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
              className="flex-1 rounded-lg border border-line bg-app px-3 py-2 text-sm text-ink outline-none focus:border-soft"
            />
            <button className="rounded-lg border border-line px-3 py-2 text-sm text-soft hover:bg-hover">
              <Plus size={16} />
            </button>
          </form>
        )}
      </section>

      <section className="rounded-xl border border-line bg-card p-4">
        <h2 className="mb-3 flex items-center gap-2 text-sm font-medium text-ink">
          <NotebookPen size={15} /> Diário de hoje
        </h2>
        <div className="space-y-3">
          <div>
            <label className="mb-1 block text-xs text-soft">O que eu fiz hoje</label>
            <textarea
              value={entry?.did || ""}
              onChange={setField("did")}
              rows={3}
              placeholder="Escreva livremente..."
              className="w-full rounded-lg border border-line bg-app px-3 py-2 text-sm text-ink outline-none focus:border-soft"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-soft">Anotação</label>
            <textarea
              value={entry?.note || ""}
              onChange={setField("note")}
              rows={2}
              placeholder="Lembretes, ideias, o que preciso fazer..."
              className="w-full rounded-lg border border-line bg-app px-3 py-2 text-sm text-ink outline-none focus:border-soft"
            />
          </div>
        </div>
      </section>

      {upcomingPlans.length > 0 && (
        <section className="rounded-xl border border-line bg-card p-4">
          <h2 className="mb-3 flex items-center gap-2 text-sm font-medium text-ink">
            <Target size={15} /> Próximos planos
          </h2>
          <ul className="space-y-1">
            {upcomingPlans.map((p) => (
              <li key={p.id} className="flex items-center justify-between text-sm">
                <span className="text-ink">{p.title}</span>
                <span className="text-xs text-soft">{p.due || "sem data"}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {entry?.mood && (
        <p className="flex items-center gap-1.5 text-xs text-soft">
          <Flame size={12} /> {moodById(entry.mood)?.label} — registrado automaticamente a cada dia.
        </p>
      )}
    </div>
  );
}
