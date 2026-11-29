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
    <div className="space-y-8">
      <header className="space-y-5">
        <div>
          <p className="text-sm font-medium text-soft">{formatLong(today)}</p>
          <h1 className="mt-2 text-4xl font-bold tracking-tight text-ink">Hoje</h1>
        </div>
        <div className="rounded-3xl border border-line bg-card px-6 py-5 shadow-sm">
          <p className="text-base italic text-soft leading-relaxed">“{quoteOfTheDay()}”</p>
        </div>
      </header>

      <section className="rounded-3xl border border-line bg-card p-6 shadow-sm">
        <h2 className="mb-5 text-lg font-semibold text-ink">Como foi seu dia?</h2>
        <div className="flex flex-wrap gap-3">
          {MOODS.map(({ id, label, Icon }) => (
            <button
              key={id}
              onClick={() => upsertEntry(today, { mood: entry?.mood === id ? null : id })}
              className={`flex items-center gap-2.5 rounded-full border-2 px-5 py-2.5 text-sm font-semibold transition-all duration-200 ${
                entry?.mood === id
                  ? "border-accent bg-accent-soft text-accent shadow-sm"
                  : "border-line bg-card text-ink hover:border-soft hover:bg-hover"
              }`}
            >
              <Icon size={16} />
              {label}
            </button>
          ))}
        </div>
      </section>

      {(todayGoals.length > 0 || monthGoals.length > 0) && (
        <section className="rounded-3xl border border-line bg-card p-6 shadow-sm">
          <h2 className="mb-4 text-lg font-semibold text-ink">Objetivos</h2>
          <ul className="space-y-3">
            {todayGoals.map((g) => (
              <li key={g.id} className="animate-slide-in">
                <button
                  onClick={() => toggleGoal(g.id)}
                  className="flex w-full items-center gap-4 rounded-2xl px-4 py-3 text-left text-sm hover:bg-hover transition-colors duration-200"
                >
                  <span
                    className={`flex h-6 w-6 items-center justify-center rounded-xl border-2 transition-all duration-200 ${
                      g.done ? "border-emerald-600 bg-emerald-600 text-white" : "border-line"
                    }`}
                  >
                    {g.done && <Check size={14} />}
                  </span>
                  <span className={g.done ? "text-soft line-through" : "text-ink"}>{g.title}</span>
                  <span className="ml-auto text-[10px] font-semibold uppercase tracking-wide text-soft">hoje</span>
                </button>
              </li>
            ))}
            {monthGoals.map((g) => (
              <li key={g.id} className="animate-slide-in">
                <button
                  onClick={() => toggleGoal(g.id)}
                  className="flex w-full items-center gap-4 rounded-2xl px-4 py-3 text-left text-sm hover:bg-hover transition-colors duration-200"
                >
                  <span
                    className={`flex h-6 w-6 items-center justify-center rounded-xl border-2 transition-all duration-200 ${
                      g.done ? "border-emerald-600 bg-emerald-600 text-white" : "border-line"
                    }`}
                  >
                    {g.done && <Check size={14} />}
                  </span>
                  <span className={g.done ? "text-soft line-through" : "text-ink"}>{g.title}</span>
                  <span className="ml-auto text-[10px] font-semibold uppercase tracking-wide text-soft">mês</span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="rounded-3xl border border-line bg-card p-6 shadow-sm">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-ink">Hábitos de hoje</h2>
          <span className="text-sm font-semibold text-soft">
            {doneCount}/{activeHabits.length}
          </span>
        </div>
        {activeHabits.length === 0 && (
          <form onSubmit={submitHabit} className="flex gap-3">
            <input
              value={habitName}
              onChange={(e) => setHabitName(e.target.value)}
              placeholder="Ex: ler 20 min, treinar..."
              className="flex-1 rounded-2xl border-2 border-line bg-app px-4 py-3 text-sm text-ink outline-none focus:border-accent transition-colors duration-200"
            />
            <button className="rounded-2xl bg-accent px-5 py-3 text-sm font-semibold text-white hover:bg-accent/90 transition-colors duration-200">
              <Plus size={18} />
            </button>
          </form>
        )}
        <ul className="space-y-3">
          {activeHabits.map((h) => {
            const checked = isChecked(h.id, today);
            return (
              <li key={h.id} className="flex items-center gap-3 animate-slide-in">
                <button
                  onClick={() => toggleCheck(h.id, today)}
                  className={`flex flex-1 items-center gap-4 rounded-2xl px-4 py-3 text-left text-sm transition-all duration-200 ${
                    checked ? "bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200" : "hover:bg-hover"
                  }`}
                >
                  <span
                    className={`flex h-6 w-6 items-center justify-center rounded-xl border-2 transition-all duration-200 ${
                      checked ? "border-emerald-600 bg-emerald-600 text-white" : "border-line"
                    }`}
                  >
                    {checked && <Check size={14} />}
                  </span>
                  <span className={checked ? "text-soft line-through" : "text-ink"}>{h.name}</span>
                </button>
                <button
                  onClick={() => removeHabit(h.id)}
                  title="Remover hábito"
                  className="shrink-0 rounded-2xl p-2 text-soft/60 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40 transition-colors duration-200"
                >
                  <Trash2 size={16} />
                </button>
              </li>
            );
          })}
        </ul>
        {activeHabits.length > 0 && (
          <form onSubmit={submitHabit} className="mt-5 flex gap-3">
            <input
              value={habitName}
              onChange={(e) => setHabitName(e.target.value)}
              placeholder="Adicionar hábito..."
              className="flex-1 rounded-2xl border-2 border-line bg-app px-4 py-3 text-sm text-ink outline-none focus:border-accent transition-colors duration-200"
            />
            <button className="rounded-2xl border-2 border-line px-5 py-3 text-sm font-semibold text-soft hover:bg-hover transition-colors duration-200">
              <Plus size={18} />
            </button>
          </form>
        )}
      </section>

      <section className="rounded-3xl border border-line bg-card p-6 shadow-sm">
        <h2 className="mb-5 flex items-center gap-3 text-lg font-semibold text-ink">
          <NotebookPen size={18} /> Diário de hoje
        </h2>
        <div className="space-y-5">
          <div>
            <label className="mb-2 block text-sm font-medium text-soft">O que eu fiz hoje</label>
            <textarea
              value={entry?.did || ""}
              onChange={setField("did")}
              rows={4}
              placeholder="Escreva livremente..."
              className="w-full rounded-2xl border-2 border-line bg-app px-4 py-3 text-sm text-ink outline-none focus:border-accent transition-colors duration-200 resize-none"
            />
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium text-soft">Anotação</label>
            <textarea
              value={entry?.note || ""}
              onChange={setField("note")}
              rows={3}
              placeholder="Lembretes, ideias, o que preciso fazer..."
              className="w-full rounded-2xl border-2 border-line bg-app px-4 py-3 text-sm text-ink outline-none focus:border-accent transition-colors duration-200 resize-none"
            />
          </div>
        </div>
      </section>

      {upcomingPlans.length > 0 && (
        <section className="rounded-3xl border border-line bg-card p-6 shadow-sm">
          <h2 className="mb-4 flex items-center gap-3 text-lg font-semibold text-ink">
            <Target size={18} /> Próximos planos
          </h2>
          <ul className="space-y-3">
            {upcomingPlans.map((p) => (
              <li key={p.id} className="flex items-center justify-between text-sm animate-slide-in">
                <span className="text-ink">{p.title}</span>
                <span className="text-xs text-soft">{p.due || "sem data"}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {entry?.mood && (
        <p className="flex items-center gap-2 text-sm text-soft">
          <Flame size={14} /> {moodById(entry.mood)?.label} — registrado automaticamente a cada dia.
        </p>
      )}
    </div>
  );
}
