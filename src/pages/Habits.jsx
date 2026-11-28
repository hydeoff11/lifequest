import { useState } from "react";
import { Flame, Pause, Play, Plus, Trash2 } from "lucide-react";
import { currentStreak, shiftISO, toISO, weekOf } from "../lib/journal";
import { useStore } from "../lib/store";

export default function Habits() {
  const { state, addHabit, toggleCheck, isChecked, toggleHabitActive, removeHabit } = useStore();
  const today = toISO();
  const week = weekOf(today);
  const [name, setName] = useState("");

  const habitDates = (habitId) =>
    new Set(
      Object.keys(state.checks)
        .filter((k) => k.startsWith(`${habitId}|`))
        .map((k) => k.split("|")[1])
    );

  const submit = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    addHabit(name);
    setName("");
  };

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold text-stone-900">Hábitos</h1>
        <p className="text-sm text-stone-500">Acompanhe sua constância semana a semana.</p>
      </header>

      <form onSubmit={submit} className="flex gap-2">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Novo hábito..."
          className="flex-1 rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm outline-none focus:border-stone-400"
        />
        <button className="flex items-center gap-1 rounded-lg bg-stone-900 px-4 py-2 text-sm text-white">
          <Plus size={15} /> Adicionar
        </button>
      </form>

      {state.habits.length === 0 && (
        <p className="rounded-xl border border-dashed border-stone-300 p-8 text-center text-sm text-stone-400">
          Nenhum hábito ainda. Crie o primeiro acima.
        </p>
      )}

      <ul className="space-y-3">
        {state.habits.map((h) => {
          const dates = habitDates(h.id);
          const streak = currentStreak(dates, today);
          return (
            <li
              key={h.id}
              className={`rounded-xl border border-stone-200 bg-white p-4 ${h.active ? "" : "opacity-50"}`}
            >
              <div className="mb-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="font-medium text-stone-900">{h.name}</span>
                  {streak > 0 && (
                    <span className="flex items-center gap-1 rounded-full bg-orange-100 px-2 py-0.5 text-xs font-medium text-orange-700">
                      <Flame size={12} /> {streak}d
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => toggleHabitActive(h.id)}
                    title={h.active ? "Pausar" : "Retomar"}
                    className="rounded-lg p-1.5 text-stone-400 hover:bg-stone-100 hover:text-stone-600"
                  >
                    {h.active ? <Pause size={15} /> : <Play size={15} />}
                  </button>
                  <button
                    onClick={() => removeHabit(h.id)}
                    title="Remover"
                    className="rounded-lg p-1.5 text-stone-400 hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 size={15} />
                  </button>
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
                            ? "border border-stone-300 bg-white text-stone-700 hover:border-stone-400"
                            : disabled
                              ? "bg-stone-50 text-stone-300"
                              : "bg-stone-100 text-stone-500 hover:bg-stone-200"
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
