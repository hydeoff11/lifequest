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
    <div className="space-y-7">
      <header className="space-y-4">
        <div>
          <p className="text-sm font-medium text-soft">{formatLong(today)}</p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight text-ink">Hoje</h1>
        </div>
        <div className="rounded-2xl border border-line bg-card px-5 py-4 shadow-sm">
          <p className="text-sm italic text-soft leading-relaxed">“{quoteOfTheDay()}”</p>
        </div>
      </header>

      <section className="rounded-2xl border border-line bg-card p-5 shadow-sm">
        <h2 className="mb-4 text-sm font-semibold text-ink">Como foi seu dia?</h2>
        <div className="flex flex-wrap gap-3">
          {MOODS.map(({ id, label, Icon }) => (
            <button
              key={id}
              onClick={() => upsertEntry(today, { mood: entry?.mood === id ? null : id })}
              className={`flex items-center gap-2.5 rounded-full border px-4 py-2.5 text-sm font-medium transition-all ${
                entry?.mood === id
                  ? "border-ink bg-ink text-app shadow-sm"
                  : "border-line bg-card text-ink hover:border-soft hover:bg-hover"
              }`}
            >
              <Icon size={15} />
              {label}
            </button>
          ))}
        </div>
      </section>

      {(todayGoals.length > 0 || monthGoals.length > 0) && (
        <section className="rounded-2xl border border-line bg-card p-5 shadow-sm">
          <h2 className="mb-4 text-sm font-semibold text-ink">Objetivos</h2>
          <ul className="space-y-2">
            {todayGoals.map((g) => (
              <li key={g.id} className="animate-slide-in">
                <button
                  onClick={() => toggleGoal(g.id)}
                  className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm hover:bg-hover transition-colors"
                >
                  <span
                    className={`flex h-5 w-5 items-center justify-center rounded-md border transition-all ${
                      g.done ? "border-emerald-600 bg-emerald-600 text-white" : "border-line"
                    }`}
                  >
                    {g.done && <Check size={13} />}
                  </span>
                  <span className={g.done ? "text-soft line-through" : "text-ink"}>{g.title}</span>
                  <span className="ml-auto text-[10px] font-medium uppercase tracking-wide text-soft">hoje</span>
                </button>
              </li>
            ))}
            {monthGoals.map((g) => (
              <li key={g.id} className="animate-slide-in">
                <button
                  onClick={() => toggleGoal(g.id)}
                  className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm hover:bg-hover transition-colors"
                >
                  <span
                    className={`flex h-5 w-5 items-center justify-center rounded-md border transition-all ${
                      g.done ? "border-emerald-600 bg-emerald-600 text-white" : "border-line"
                    }`}
                  >
                    {g.done && <Check size={13} />}
                  </span>
                  <span className={g.done ? "text-soft line-through" : "text-ink"}>{g.title}</span>
                  <span className="ml-auto text-[10px] font-medium uppercase tracking-wide text-soft">mês</span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="rounded-2xl border border-line bg-card p-5 shadow-sm">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-ink">Hábitos de hoje</h2>
          <span className="text-xs font-medium text-soft">
            {doneCount}/{activeHabits.length}
          </span>
        </div>
        {activeHabits.length === 0 && (
          <form onSubmit={submitHabit} className="flex gap-3">
            <input
              value={habitName}
              onChange={(e) => setHabitName(e.target.value)}
              placeholder="Ex: ler 20 min, treinar..."
              className="flex-1 rounded-xl border border-line bg-app px-4 py-3 text-sm text-ink outline-none focus:border-soft transition-colors"
            />
            <button className="rounded-xl bg-ink px-4 py-3 text-sm text-app hover:bg-ink/90 transition-colors">
              <Plus size={16} />
            </button>
          </form>
        )}
        <ul className="space-y-2">
          {activeHabits.map((h) => {
            const checked = isChecked(h.id, today);
            return (
              <li key={h.id} className="flex items-center gap-2 animate-slide-in">
                <button
                  onClick={() => toggleCheck(h.id, today)}
                  className={`flex flex-1 items-center gap-3 rounded-xl px-4 py-2.5 text-left text-sm transition-all ${
                    checked ? "bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200" : "hover:bg-hover"
                  }`}
                >
                  <span
                    className={`flex h-5 w-5 items-center justify-center rounded-md border transition-all ${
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
                  className="shrink-0 rounded-xl p-2 text-soft/60 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40 transition-colors"
                >
                  <Trash2 size={15} />
                </button>
              </li>
            );
          })}
        </ul>
        {activeHabits.length > 0 && (
          <form onSubmit={submitHabit} className="mt-4 flex gap-3">
            <input
              value={habitName}
              onChange={(e) => setHabitName(e.target.value)}
              placeholder="Adicionar hábito..."
              className="flex-1 rounded-xl border border-line bg-app px-4 py-3 text-sm text-ink outline-none focus:border-soft transition-colors"
            />
            <button className="rounded-xl border border-line px-4 py-3 text-sm text-soft hover:bg-hover transition-colors">
              <Plus size={16} />
            </button>
          </form>
        )}
      </section>

      <section className="rounded-2xl border border-line bg-card p-5 shadow-sm">
        <h2 className="mb-4 flex items-center gap-2 text-sm font-semibold text-ink">
          <NotebookPen size={16} /> Diário de hoje
        </h2>
        <div className="space-y-4">
          <div>
            <label className="mb-2 block text-xs font-medium text-soft">O que eu fiz hoje</label>
            <textarea
              value={entry?.did || ""}
              onChange={setField("did")}
              rows={3}
              placeholder="Escreva livremente..."
              className="w-full rounded-xl border border-line bg-app px-4 py-3 text-sm text-ink outline-none focus:border-soft transition-colors resize-none"
            />
          </div>
          <div>
            <label className="mb-2 block text-xs font-medium text-soft">Anotação</label>
            <textarea
              value={entry?.note || ""}
              onChange={setField("note")}
              rows={2}
              placeholder="Lembretes, ideias, o que preciso fazer..."
              className="w-full rounded-xl border border-line bg-app px-4 py-3 text-sm text-ink outline-none focus:border-soft transition-colors resize-none"
            />
          </div>
        </div>
      </section>

      {upcomingPlans.length > 0 && (
        <section className="rounded-2xl border border-line bg-card p-5 shadow-sm">
          <h2 className="mb-4 flex items-center gap-2 text-sm font-semibold text-ink">
            <Target size={16} /> Próximos planos
          </h2>
          <ul className="space-y-2">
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
        <p className="flex items-center gap-2 text-xs text-soft">
          <Flame size={13} /> {moodById(entry.mood)?.label} — registrado automaticamente a cada dia.
        </p>
      )}
    </div>
  );
}
