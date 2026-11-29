import { useState } from "react";
import { Flame, Pause, Play, Plus, Trash2 } from "lucide-react";
import { currentStreak, toISO, weekOf } from "../lib/journal";
import { HABIT_CATEGORIES, useStore } from "../lib/store";

export default function Habits() {
  const { state, addHabit, setHabitGoal, setHabitCategory, toggleCheck, isChecked, toggleHabitActive, removeHabit } = useStore();
  const today = toISO();
  const week = weekOf(today);
  const weekIsos = new Set(week.map((d) => d.iso));
  const [name, setName] = useState("");
  const [goal, setGoal] = useState(5);
  const [category, setCategory] = useState("outro");

  const habitDates = (habitId) =>
    new Set(
      Object.keys(state.checks)
        .filter((k) => k.startsWith(`${habitId}|`))
        .map((k) => k.split("|")[1])
    );

  const weekCount = (habitId) =>
    [...habitDates(habitId)].filter((d) => weekIsos.has(d)).length;

  const submit = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    addHabit(name, goal, category);
    setName("");
    setCategory("outro");
  };

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold text-ink">Hábitos</h1>
        <p className="text-sm text-soft">Acompanhe sua constância semana a semana.</p>
      </header>

      <form onSubmit={submit} className="flex flex-col gap-2 sm:flex-row">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Novo hábito..."
          className="flex-1 rounded-lg border border-line bg-card px-3 py-2 text-sm text-ink outline-none focus:border-soft"
        />
        <div className="flex gap-2">
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            title="Categoria"
            className="rounded-lg border border-line bg-card px-2 py-2 text-sm text-ink outline-none"
          >
            {HABIT_CATEGORIES.map((c) => (
              <option key={c.id} value={c.id}>{c.label}</option>
            ))}
          </select>
          <select
            value={goal}
            onChange={(e) => setGoal(Number(e.target.value))}
            title="Meta de dias por semana"
            className="rounded-lg border border-line bg-card px-2 py-2 text-sm text-ink outline-none"
          >
            {[1, 2, 3, 4, 5, 6, 7].map((n) => (
              <option key={n} value={n}>{n}x/semana</option>
            ))}
          </select>
          <button className="flex items-center gap-1 rounded-lg bg-ink px-4 py-2 text-sm text-app">
            <Plus size={15} /> Adicionar
          </button>
        </div>
      </form>

      {state.habits.length === 0 && (
        <p className="rounded-xl border border-dashed border-line p-8 text-center text-sm text-soft">
          Nenhum hábito ainda. Crie o primeiro acima.
        </p>
      )}

      <ul className="space-y-3">
        {state.habits.map((h) => {
          const dates = habitDates(h.id);
          const streak = currentStreak(dates, today);
          const doneThisWeek = weekCount(h.id);
          const pct = Math.min(100, Math.round((doneThisWeek / h.goal) * 100));
          const goalMet = doneThisWeek >= h.goal;
          return (
            <li
              key={h.id}
              className={`rounded-xl border border-line bg-card p-4 ${h.active ? "" : "opacity-50"}`}
            >
              <div className="mb-3 flex items-center justify-between">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-medium text-ink">{h.name}</span>
                  {streak > 0 && (
                    <span className="flex items-center gap-1 rounded-full bg-orange-100 px-2 py-0.5 text-xs font-medium text-orange-700 dark:bg-orange-950/50 dark:text-orange-300">
                      <Flame size={12} /> {streak}d
                    </span>
                  )}
                  <select
                    value={h.category || "outro"}
                    onChange={(e) => setHabitCategory(h.id, e.target.value)}
                    title="Categoria"
                    className="rounded-md border border-line bg-app px-1.5 py-0.5 text-[11px] text-soft outline-none"
                  >
                    {HABIT_CATEGORIES.map((c) => (
                      <option key={c.id} value={c.id}>{c.label}</option>
                    ))}
                  </select>
                  <select
                    value={h.goal}
                    onChange={(e) => setHabitGoal(h.id, e.target.value)}
                    title="Meta de dias por semana"
                    className="rounded-md border border-line bg-app px-1.5 py-0.5 text-[11px] text-soft outline-none"
                  >
                    {[1, 2, 3, 4, 5, 6, 7].map((n) => (
                      <option key={n} value={n}>{n}x/sem</option>
                    ))}
                  </select>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => toggleHabitActive(h.id)}
                    title={h.active ? "Pausar" : "Retomar"}
                    className="rounded-lg p-1.5 text-soft hover:bg-hover hover:text-ink"
                  >
                    {h.active ? <Pause size={15} /> : <Play size={15} />}
                  </button>
                  <button
                    onClick={() => removeHabit(h.id)}
                    title="Remover"
                    className="rounded-lg p-1.5 text-soft hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>

              <div className="mb-3">
                <div className="mb-1 flex items-center justify-between text-[11px]">
                  <span className={goalMet ? "font-medium text-emerald-600" : "text-soft"}>
                    {doneThisWeek}/{h.goal} dias esta semana
                  </span>
                  {goalMet && <span className="text-emerald-600">meta batida</span>}
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-hover">
                  <div
                    className={`h-full rounded-full transition-all ${goalMet ? "bg-emerald-500" : "bg-soft"}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>

              <div className="flex gap-1.5">
                {week.map((d) => {
                  const checked = isChecked(h.id, d.iso);
                  const disabled = d.isFuture;
                  return (
                    <button
                      key={d.iso}
                      disabled={disabled}
                      onClick={() => toggleCheck(h.id, d.iso)}
                      title={d.iso}
                      className={`flex h-9 flex-1 flex-col items-center justify-center rounded-lg text-[10px] transition ${
                        checked
                          ? "bg-emerald-600 text-white"
                          : d.isToday
                            ? "border border-line bg-card text-ink hover:border-soft"
                            : disabled
                              ? "bg-app text-soft/50"
                              : "bg-hover text-soft hover:bg-line"
                      }`}
                    >
                      <span className={d.isToday ? "font-semibold" : ""}>{d.label}</span>
                      <span>{d.iso.slice(8)}</span>
                    </button>
                  );
                })}
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
