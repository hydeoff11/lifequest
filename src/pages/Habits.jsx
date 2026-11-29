import { useState } from "react";
import { CalendarDays, ChevronLeft, ChevronRight, Flame, Pause, Play, Plus, Trash2, X } from "lucide-react";
import { Card, EmptyState, PageHeader, ghostBtn, inputCls, primaryBtn, selectCls } from "../components/ui";
import { currentStreak, fromISO, shiftISO, toISO, weekOf } from "../lib/journal";
import { HABIT_CATEGORIES, useStore } from "../lib/store";

const shortDate = (iso) =>
  fromISO(iso).toLocaleDateString("pt-BR", { day: "numeric", month: "short" }).replace(".", "");

export default function Habits() {
  const { state, addHabit, setHabitGoal, setHabitCategory, toggleCheck, isChecked, toggleHabitActive, removeHabit } = useStore();
  const today = toISO();
  const [weekOffset, setWeekOffset] = useState(0);
  const week = weekOf(shiftISO(today, weekOffset * 7));
  const weekIsos = new Set(week.map((d) => d.iso));
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [goal, setGoal] = useState(5);
  const [category, setCategory] = useState("outro");

  const habitDates = (habitId) =>
    new Set(
      Object.keys(state.checks)
        .filter((k) => k.startsWith(`${habitId}|`))
        .map((k) => k.split("|")[1])
    );

  const submit = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    addHabit(name, goal, category);
    setName("");
    setCategory("outro");
    setShowForm(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Hábitos"
        subtitle="Seu ritmo semanal"
        action={
          <button onClick={() => setShowForm((v) => !v)} className={primaryBtn} aria-expanded={showForm}>
            {showForm ? <X size={18} /> : <Plus size={18} />}
            {showForm ? "Cancelar" : "Novo hábito"}
          </button>
        }
      />

      {showForm && (
        <Card className="animate-fade-in">
          <form onSubmit={submit} className="flex flex-col gap-3 sm:flex-row">
            <label htmlFor="habit-name" className="sr-only">Nome do hábito</label>
            <input
              id="habit-name"
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex: meditar 10 min"
              className={inputCls}
            />
            <div className="flex gap-3">
              <select value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Categoria" className={selectCls}>
                {HABIT_CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>{c.label}</option>
                ))}
              </select>
              <select value={goal} onChange={(e) => setGoal(Number(e.target.value))} aria-label="Meta de dias por semana" className={selectCls}>
                {[1, 2, 3, 4, 5, 6, 7].map((n) => (
                  <option key={n} value={n}>{n}x/semana</option>
                ))}
              </select>
              <button className={primaryBtn}>Adicionar</button>
            </div>
          </form>
        </Card>
      )}

      <div className="flex items-center justify-between rounded-3xl border border-line bg-card px-4 py-4 shadow-sm sm:px-6">
        <button onClick={() => setWeekOffset((w) => w - 1)} className={ghostBtn}>
          <ChevronLeft size={16} /> Anterior
        </button>
        <p className="flex items-center gap-2 font-journal text-lg font-semibold text-ink">
          <CalendarDays size={18} className="text-accent" aria-hidden="true" />
          {shortDate(week[0].iso)} – {shortDate(week[6].iso)}
        </p>
        <button onClick={() => setWeekOffset((w) => w + 1)} disabled={weekOffset >= 0} className={ghostBtn}>
          Próxima <ChevronRight size={16} />
        </button>
      </div>

      {state.habits.length === 0 ? (
        <Card>
          <EmptyState
            icon={Plus}
            title="Comece seu primeiro hábito"
            text="Hábitos são os ritmos gentis do seu dia. Adicione um para acompanhar ao longo da semana."
          />
        </Card>
      ) : (
        <ul className="space-y-5">
          {state.habits.map((h) => {
            const dates = habitDates(h.id);
            const streak = currentStreak(dates, today);
            const doneThisWeek = [...dates].filter((d) => weekIsos.has(d)).length;
            const pct = Math.min(100, Math.round((doneThisWeek / h.goal) * 100));
            const goalMet = doneThisWeek >= h.goal;
            return (
              <li
                key={h.id}
                className={`rounded-3xl border border-line bg-card p-5 shadow-sm transition-opacity sm:p-7 ${h.active ? "" : "opacity-50"}`}
              >
                <div className="mb-5 flex items-start justify-between gap-4">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-3">
                      <h2 className="font-journal text-xl font-semibold text-ink">{h.name}</h2>
                      {streak > 0 && (
                        <span className="flex items-center gap-1 rounded-full bg-accent-soft px-2.5 py-0.5 text-xs font-semibold text-accent">
                          <Flame size={13} aria-hidden="true" /> {streak}d
                        </span>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <select
                        value={h.category || "outro"}
                        onChange={(e) => setHabitCategory(h.id, e.target.value)}
                        aria-label="Categoria"
                        className="rounded-lg bg-field px-2 py-1 text-[11px] text-soft outline-none"
                      >
                        {HABIT_CATEGORIES.map((c) => (
                          <option key={c.id} value={c.id}>{c.label}</option>
                        ))}
                      </select>
                      <select
                        value={h.goal}
                        onChange={(e) => setHabitGoal(h.id, e.target.value)}
                        aria-label="Meta de dias por semana"
                        className="rounded-lg bg-field px-2 py-1 text-[11px] text-soft outline-none"
                      >
                        {[1, 2, 3, 4, 5, 6, 7].map((n) => (
                          <option key={n} value={n}>{n}x/sem</option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => toggleHabitActive(h.id)}
                      title={h.active ? "Pausar" : "Retomar"}
                      aria-label={h.active ? "Pausar hábito" : "Retomar hábito"}
                      className="rounded-xl p-2.5 text-soft transition-colors duration-200 hover:bg-hover hover:text-ink"
                    >
                      {h.active ? <Pause size={17} /> : <Play size={17} />}
                    </button>
                    <button
                      onClick={() => removeHabit(h.id)}
                      title="Remover"
                      aria-label="Remover hábito"
                      className="rounded-xl p-2.5 text-soft transition-colors duration-200 hover:bg-hover hover:text-accent"
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>
                </div>

                <div className="mb-5">
                  <div className="mb-2 flex items-center justify-between text-sm">
                    <span className={goalMet ? "font-semibold text-sage" : "text-soft"}>
                      {doneThisWeek}/{h.goal} dias nesta semana
                    </span>
                    {goalMet && <span className="font-semibold text-sage">meta batida</span>}
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-field">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${goalMet ? "bg-sage" : "bg-accent"}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-7 gap-2">
                  {week.map((d) => {
                    const checked = isChecked(h.id, d.iso);
                    return (
                      <button
                        key={d.iso}
                        disabled={d.isFuture}
                        onClick={() => toggleCheck(h.id, d.iso)}
                        aria-pressed={checked}
                        aria-label={`${h.name} em ${d.iso}`}
                        className={`flex h-14 flex-col items-center justify-center gap-0.5 rounded-2xl text-[11px] transition-all duration-200 ${
                          checked
                            ? "bg-sage text-on-accent shadow-sm"
                            : d.isToday
                              ? "bg-field text-ink ring-2 ring-accent/70 hover:bg-hover"
                              : d.isFuture
                                ? "bg-field/50 text-soft/40"
                                : "bg-field text-soft hover:bg-hover hover:text-ink"
                        }`}
                      >
                        <span className="font-semibold uppercase">{d.label}</span>
                        <span>{d.iso.slice(8)}</span>
                      </button>
                    );
                  })}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
