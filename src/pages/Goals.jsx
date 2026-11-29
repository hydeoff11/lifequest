import { useMemo, useState } from "react";
import { Check, Lightbulb, Plus, Target, Trash2 } from "lucide-react";
import DateInput from "../components/DateInput";
import { tipsForGoal } from "../lib/coaching";
import { monthKey, toISO } from "../lib/journal";
import { useStore } from "../lib/store";

export default function Goals() {
  const { state, addGoal, setGoalProgress, toggleGoal, removeGoal } = useStore();
  const today = toISO();
  const thisMonth = monthKey(today);
  const [title, setTitle] = useState("");
  const [period, setPeriod] = useState("mes");
  const [targetValue, setTargetValue] = useState("");
  const [unit, setUnit] = useState("");
  const [deadline, setDeadline] = useState("");
  const [openTips, setOpenTips] = useState(null);

  const dayGoals = state.goals.filter((g) => g.period === "dia" && g.target === today);
  const monthGoals = state.goals.filter((g) => g.period === "mes" && g.target === thisMonth);
  const otherGoals = state.goals.filter(
    (g) => !(g.period === "dia" && g.target === today) && !(g.period === "mes" && g.target === thisMonth)
  );

  const submit = (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    addGoal(title, period, period === "dia" ? today : thisMonth, {
      targetValue: targetValue || null,
      unit,
      deadline: deadline || null,
    });
    setTitle("");
    setTargetValue("");
    setUnit("");
    setDeadline("");
  };

  const GoalRow = ({ g }) => {
    const tips = useMemo(() => tipsForGoal(g, state, today), [g, state, today]);
    const isOpen = openTips === g.id;
    const pct = g.targetValue
      ? Math.min(100, Math.round((g.currentValue / g.targetValue) * 100))
      : null;
    const measurable = g.targetValue && !g.done;

    return (
      <li className="rounded-xl px-3 py-3 hover:bg-hover transition-colors">
        <div className="flex items-center gap-3">
          <button
            onClick={() => toggleGoal(g.id)}
            className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-all ${
              g.done ? "border-emerald-600 bg-emerald-600 text-white" : "border-line"
            }`}
          >
            {g.done && <Check size={12} />}
          </button>
          <div className="min-w-0 flex-1">
            <p className={`text-sm ${g.done ? "text-soft line-through" : "text-ink"}`}>
              {g.title}
            </p>
            {g.targetValue && (
              <p className="text-[11px] text-soft">
                {g.currentValue}/{g.targetValue} {g.unit}
                {g.deadline && ` · até ${g.deadline.split("-").reverse().join("/")}`}
              </p>
            )}
          </div>
          {measurable && (
            <div className="flex shrink-0 items-center gap-2">
              <button
                onClick={() => setGoalProgress(g.id, g.currentValue - 1)}
                className="rounded-lg border border-line px-2 py-1 text-xs text-soft hover:bg-card transition-colors"
              >
                −
              </button>
              <button
                onClick={() => setGoalProgress(g.id, g.currentValue + 1)}
                className="rounded-lg border border-line px-2 py-1 text-xs text-soft hover:bg-card transition-colors"
              >
                +
              </button>
            </div>
          )}
          <button
            onClick={() => setOpenTips(isOpen ? null : g.id)}
            title="Dicas para alcançar"
            className={`shrink-0 rounded-xl p-2 transition-colors ${isOpen ? "bg-amber-100 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300" : "text-soft hover:bg-hover hover:text-ink"}`}
          >
            <Lightbulb size={16} />
          </button>
          <button
            onClick={() => removeGoal(g.id)}
            className="shrink-0 rounded-xl p-2 text-soft hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40 transition-colors"
          >
            <Trash2 size={16} />
          </button>
        </div>

        {measurable && (
          <div className="mt-3 flex items-center gap-3 pl-8">
            <div className="h-2 flex-1 overflow-hidden rounded-full bg-hover">
              <div className="h-full rounded-full bg-ink transition-all duration-300" style={{ width: `${pct}%` }} />
            </div>
            <span className="w-10 text-right text-[11px] text-soft">{pct}%</span>
          </div>
        )}

        {isOpen && (
          <div className="mt-3 ml-8 rounded-xl border border-amber-200 bg-amber-50 p-4 dark:border-amber-900/50 dark:bg-amber-950/30">
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-amber-700 dark:text-amber-400">
              Como chegar lá
            </p>
            <ul className="space-y-2">
              {tips.map((t, i) => (
                <li key={i} className="flex gap-3 text-xs text-ink animate-slide-in">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500" />
                  {t}
                </li>
              ))}
            </ul>
          </div>
        )}
      </li>
    );
  };

  return (
    <div className="space-y-7">
      <header className="space-y-1">
        <h1 className="text-3xl font-semibold tracking-tight text-ink">Objetivos</h1>
        <p className="text-sm text-soft">Metas do dia e do mês — com dicas personalizadas.</p>
      </header>

      <form onSubmit={submit} className="flex flex-col gap-3">
        <div className="flex flex-col gap-3 sm:flex-row">
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Novo objetivo..."
            className="flex-1 rounded-xl border border-line bg-card px-4 py-3 text-sm text-ink outline-none focus:border-soft transition-colors"
          />
          <select
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
            className="rounded-xl border border-line bg-card px-3 py-3 text-sm text-ink outline-none transition-colors"
          >
            <option value="dia">Hoje</option>
            <option value="mes">Este mês</option>
          </select>
          <button className="flex items-center gap-2 rounded-xl bg-ink px-5 py-3 text-sm font-medium text-app hover:bg-ink/90 transition-colors">
            <Plus size={16} /> Adicionar
          </button>
        </div>
        <div className="flex flex-wrap gap-3">
          <input
            value={targetValue}
            onChange={(e) => setTargetValue(e.target.value.replace(/\D/g, ""))}
            placeholder="Meta numérica (ex: 1000)"
            inputMode="numeric"
            className="w-44 rounded-xl border border-line bg-card px-4 py-3 text-sm text-ink outline-none focus:border-soft transition-colors"
          />
          <input
            value={unit}
            onChange={(e) => setUnit(e.target.value)}
            placeholder="Unidade (R$, km, vezes...)"
            className="w-48 rounded-xl border border-line bg-card px-4 py-3 text-sm text-ink outline-none focus:border-soft transition-colors"
          />
          <DateInput
            value={deadline}
            onChange={setDeadline}
            className="w-36 rounded-xl border border-line bg-card px-4 py-3 text-sm text-ink outline-none focus:border-soft transition-colors"
          />
          <span className="self-center text-[11px] text-soft">opcional — pra metas mensuráveis</span>
        </div>
      </form>

      <GoalSection title="Objetivos de hoje" goals={dayGoals} empty="Nenhum objetivo para hoje." render={GoalRow} />
      <GoalSection title="Objetivos do mês" goals={monthGoals} empty="Nenhum objetivo para este mês." render={GoalRow} />

      {otherGoals.length > 0 && (
        <section className="rounded-2xl border border-line bg-card p-5 shadow-sm">
          <h2 className="mb-3 text-sm font-semibold text-ink">Outros períodos</h2>
          <ul className="space-y-2">
            {otherGoals.map((g) => <GoalRow key={g.id} g={g} />)}
          </ul>
        </section>
      )}
    </div>
  );
}

function GoalSection({ title, goals, empty, render: Row }) {
  return (
    <section className="rounded-2xl border border-line bg-card p-5 shadow-sm">
      <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold text-ink">
        <Target size={16} /> {title}
      </h2>
      {goals.length === 0 ? (
        <p className="px-2 py-2 text-sm text-soft">{empty}</p>
      ) : (
        <ul className="space-y-2">{goals.map((g) => <Row key={g.id} g={g} />)}</ul>
      )}
    </section>
  );
}
