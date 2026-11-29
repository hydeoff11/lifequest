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
    <div className="space-y-7">
      <header className="space-y-1">
        <h1 className="text-3xl font-semibold tracking-tight text-ink">Hábitos</h1>
        <p className="text-sm text-soft">Acompanhe sua constância semana a semana.</p>
      </header>

      <form onSubmit={submit} className="flex flex-col gap-3 sm:flex-row">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Novo hábito..."
          className="flex-1 rounded-xl border border-line bg-card px-4 py-3 text-sm text-ink outline-none focus:border-soft transition-colors"
        />
        <div className="flex gap-3">
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            title="Categoria"
            className="rounded-xl border border-line bg-card px-3 py-3 text-sm text-ink outline-none transition-colors"
          >
            {HABIT_CATEGORIES.map((c) => (
              <option key={c.id} value={c.id}>{c.label}</option>
            ))}
          </select>
          <select
            value={goal}
            onChange={(e) => setGoal(Number(e.target.value))}
            title="Meta de dias por semana"
            className="rounded-xl border border-line bg-card px-3 py-3 text-sm text-ink outline-none transition-colors"
          >
            {[1, 2, 3, 4, 5, 6, 7].map((n) => (
              <option key={n} value={n}>{n}x/semana</option>
            ))}
          </select>
          <button className="flex items-center gap-2 rounded-xl bg-ink px-5 py-3 text-sm font-medium text-app hover:bg-ink/90 transition-colors">
            <Plus size={16} /> Adicionar
          </button>
        </div>
      </form>

      {state.habits.length === 0 && (
        <p className="rounded-2xl border border-dashed border-line p-10 text-center text-sm text-soft">
          Nenhum hábito ainda. Crie o primeiro acima.
        </p>
      )}

      <ul className="space-y-4">
        {state.habits.map((h) => {
          const dates = habitDates(h.id);
          const streak = currentStreak(dates, today);
          const doneThisWeek = weekCount(h.id);
          const pct = Math.min(100, Math.round((doneThisWeek / h.goal) * 100));
          const goalMet = doneThisWeek >= h.goal;
          return (
            <li
              key={h.id}
              className={`rounded-2xl border border-line bg-card p-5 shadow-sm ${h.active ? "" : "opacity-50"}`}
            >
              <div className="mb-4 flex items-center justify-between">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-medium text-ink">{h.name}</span>
                  {streak > 0 && (
                    <span className="flex items-center gap-1.5 rounded-full bg-orange-100 px-2.5 py-1 text-xs font-medium text-orange-700 dark:bg-orange-950/50 dark:text-orange-300">
                      <Flame size={13} /> {streak}d
                    </span>
                  )}
                  <select
                    value={h.category || "outro"}
                    onChange={(e) => setHabitCategory(h.id, e.target.value)}
                    title="Categoria"
                    className="rounded-lg border border-line bg-app px-2 py-1 text-[11px] text-soft outline-none transition-colors"
                  >
                    {HABIT_CATEGORIES.map((c) => (
                      <option key={c.id} value={c.id}>{c.label}</option>
                    ))}
                  </select>
                  <select
                    value={h.goal}
                    onChange={(e) => setHabitGoal(h.id, e.target.value)}
                    title="Meta de dias por semana"
                    className="rounded-lg border border-line bg-app px-2 py-1 text-[11px] text-soft outline-none transition-colors"
                  >
                    {[1, 2, 3, 4, 5, 6, 7].map((n) => (
                      <option key={n} value={n}>{n}x/sem</option>
                    ))}
                  </select>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => toggleHabitActive(h.id)}
                    title={h.active ? "Pausar" : "Retomar"}
                    className="rounded-xl p-2 text-soft hover:bg-hover hover:text-ink transition-colors"
                  >
                    {h.active ? <Pause size={16} /> : <Play size={16} />}
                  </button>
                  <button
                    onClick={() => removeHabit(h.id)}
                    title="Remover"
                    className="rounded-xl p-2 text-soft hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40 transition-colors"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>

              <div className="mb-4">
                <div className="mb-2 flex items-center justify-between text-xs">
                  <span className={goalMet ? "font-medium text-emerald-600" : "text-soft"}>
                    {doneThisWeek}/{h.goal} dias esta semana
                  </span>
                  {goalMet && <span className="text-emerald-600 font-medium">meta batida</span>}
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-hover">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${goalMet ? "bg-emerald-500" : "bg-soft"}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>

              <div className="flex gap-2">
                {week.map((d) => {
                  const checked = isChecked(h.id, d.iso);
                  const disabled = d.isFuture;
                  return (
                    <button
                      key={d.iso}
                      disabled={disabled}
                      onClick={() => toggleCheck(h.id, d.iso)}
                      title={d.iso}
                      className={`flex h-10 flex-1 flex-col items-center justify-center rounded-xl text-[10px] transition-all ${
                        checked
                          ? "bg-emerald-600 text-white shadow-sm"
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
