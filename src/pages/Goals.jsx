import { useMemo, useState } from "react";
import { Check, Lightbulb, Plus, Target, Trash2 } from "lucide-react";
import DateInput from "../components/DateInput";
import { Card, IconTile, PageHeader } from "../components/ui";
import { tipsForGoal } from "../lib/coaching";
import { monthKey, shiftISO, shiftMonth, toISO } from "../lib/journal";
import { useStore } from "../lib/store";

export default function Goals() {
  const { state, addGoal, setGoalProgress, toggleGoal, removeGoal } = useStore();
  const today = toISO();
  const tomorrow = shiftISO(today, 1);
  const thisMonth = monthKey(today);
  const nextMonth = shiftMonth(thisMonth, 1);
  const [title, setTitle] = useState("");
  const [period, setPeriod] = useState("mes");
  const [targetValue, setTargetValue] = useState("");
  const [unit, setUnit] = useState("");
  const [deadline, setDeadline] = useState("");
  const [openTips, setOpenTips] = useState(null);

  const dayGoals = state.goals.filter((g) => g.target === today);
  const monthGoals = state.goals.filter((g) => g.target === thisMonth);
  const otherGoals = state.goals.filter(
    (g) => g.target !== today && g.target !== thisMonth
  );

  const submit = (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    let target;
    if (period === "hoje") target = today;
    else if (period === "amanha") target = tomorrow;
    else if (period === "mes") target = thisMonth;
    else if (period === "proximo-mes") target = nextMonth;
    else target = today;

    addGoal(title, "dia", target, {
      targetValue: targetValue || null,
      unit,
      deadline: null,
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
      <li className="rounded-2xl px-4 py-4 hover:bg-hover transition-colors duration-200">
        <div className="flex items-center gap-4">
          <button
            onClick={() => toggleGoal(g.id)}
            className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-xl border-2 transition-all duration-200 ${
              g.done ? "border-sage bg-sage text-on-accent" : "border-line"
            }`}
          >
            {g.done && <Check size={14} />}
          </button>
          <div className="min-w-0 flex-1">
            <p className={`text-sm ${g.done ? "text-soft line-through" : "text-ink"}`}>
              {g.title}
            </p>
            {g.targetValue && (
              <p className="text-xs text-soft">
                {g.currentValue}/{g.targetValue} {g.unit}
                {g.deadline && ` · até ${g.deadline.split("-").reverse().join("/")}`}
              </p>
            )}
          </div>
          {measurable && (
            <div className="flex shrink-0 items-center gap-2">
              <button
                onClick={() => setGoalProgress(g.id, g.currentValue - 1)}
                className="rounded-xl bg-field px-2.5 py-1 text-sm text-soft hover:bg-hover hover:text-ink transition-colors duration-200"
              >
                −
              </button>
              <button
                onClick={() => setGoalProgress(g.id, g.currentValue + 1)}
                className="rounded-xl bg-field px-2.5 py-1 text-sm text-soft hover:bg-hover hover:text-ink transition-colors duration-200"
              >
                +
              </button>
            </div>
          )}
          <button
            onClick={() => setOpenTips(isOpen ? null : g.id)}
            title="Dicas para alcançar"
            className={`shrink-0 rounded-2xl p-2.5 transition-colors duration-200 ${isOpen ? "bg-accent-soft text-accent" : "text-soft hover:bg-hover hover:text-ink"}`}
          >
            <Lightbulb size={18} />
          </button>
          <button
            onClick={() => removeGoal(g.id)}
            className="shrink-0 rounded-2xl p-2.5 text-soft hover:bg-hover hover:text-accent transition-colors duration-200"
          >
            <Trash2 size={18} />
          </button>
        </div>

        {measurable && (
          <div className="mt-4 flex items-center gap-4 pl-10">
            <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-hover">
              <div className="h-full rounded-full bg-accent transition-all duration-300" style={{ width: `${pct}%` }} />
            </div>
            <span className="w-12 text-right text-sm text-soft">{pct}%</span>
          </div>
        )}

        {isOpen && (
          <div className="mt-4 ml-10 rounded-2xl border border-line bg-field p-5">
            <p className="mb-3 text-xs font-bold uppercase tracking-wide text-accent">
              Como chegar lá
            </p>
            <ul className="space-y-3">
              {tips.map((t, i) => (
                <li key={i} className="flex gap-3 text-sm text-ink animate-slide-in">
                  <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-accent" />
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
    <div className="space-y-8">
      <PageHeader title="Objetivos" subtitle="Metas do dia e do mês, com dicas personalizadas" />

      <Card icon={Target} title="Novo objetivo" subtitle="Pequeno ou grande, comece por aqui">
      <form onSubmit={submit} className="flex flex-col gap-4">
        <div className="flex flex-col gap-4 sm:flex-row">
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Novo objetivo..."
            className="flex-1 rounded-2xl border border-transparent bg-field px-4 py-3 text-sm text-ink placeholder:text-soft/60 outline-none transition-colors duration-200 focus:border-accent/60"
          />
          <select
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
            className="rounded-2xl border border-transparent bg-field px-4 py-3 text-sm text-ink outline-none transition-colors duration-200 focus:border-accent/60"
          >
            <option value="hoje">Hoje</option>
            <option value="amanha">Amanhã</option>
            <option value="mes">Este mês</option>
            <option value="proximo-mes">Próximo mês</option>
          </select>
          <button className="flex items-center justify-center gap-2 rounded-2xl bg-accent px-5 py-3 text-sm font-semibold text-on-accent shadow-sm shadow-accent/20 transition-all duration-200 hover:brightness-110">
            <Plus size={18} /> Adicionar
          </button>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:flex sm:flex-wrap sm:gap-4">
          <input
            value={targetValue}
            onChange={(e) => setTargetValue(e.target.value.replace(/\D/g, ""))}
            placeholder="Meta (ex: 1000)"
            inputMode="numeric"
            className="w-full min-w-0 sm:w-48 rounded-2xl border border-transparent bg-field px-4 py-3 text-sm text-ink placeholder:text-soft/60 outline-none transition-colors duration-200 focus:border-accent/60"
          />
          <input
            value={unit}
            onChange={(e) => setUnit(e.target.value)}
            placeholder="Unidade (km...)"
            className="w-full min-w-0 sm:w-52 rounded-2xl border border-transparent bg-field px-4 py-3 text-sm text-ink placeholder:text-soft/60 outline-none transition-colors duration-200 focus:border-accent/60"
          />
          <span className="self-center text-xs text-soft">opcional — pra metas mensuráveis</span>
        </div>
      </form>
      </Card>

      <GoalSection title="Objetivos de hoje" goals={dayGoals} empty="Nenhum objetivo para hoje." render={GoalRow} />
      <GoalSection title="Objetivos do mês" goals={monthGoals} empty="Nenhum objetivo para este mês." render={GoalRow} />

      {otherGoals.length > 0 && (
        <section className="rounded-3xl border border-line bg-card p-5 shadow-sm sm:p-6">
          <h2 className="mb-4 font-journal text-2xl font-semibold text-ink">Outros períodos</h2>
          <ul className="space-y-3">
            {otherGoals.map((g) => <GoalRow key={g.id} g={g} />)}
          </ul>
        </section>
      )}
    </div>
  );
}

function GoalSection({ title, goals, empty, render: Row }) {
  return (
    <section className="rounded-3xl border border-line bg-card p-5 shadow-sm sm:p-6">
      <h2 className="mb-4 flex items-center gap-4 font-journal text-2xl font-semibold text-ink">
        <IconTile icon={Target} /> {title}
      </h2>
      {goals.length === 0 ? (
        <p className="px-2 py-3 text-sm text-soft">{empty}</p>
      ) : (
        <ul className="space-y-3">{goals.map((g) => <Row key={g.id} g={g} />)}</ul>
      )}
    </section>
  );
}
