import { useState } from "react";
import { Check, Plus, Target, Trash2 } from "lucide-react";
import { monthKey, toISO } from "../lib/journal";
import { useStore } from "../lib/store";

export default function Goals() {
  const { state, addGoal, toggleGoal, removeGoal } = useStore();
  const today = toISO();
  const thisMonth = monthKey(today);
  const [title, setTitle] = useState("");
  const [period, setPeriod] = useState("dia");

  const dayGoals = state.goals.filter((g) => g.period === "dia" && g.target === today);
  const monthGoals = state.goals.filter((g) => g.period === "mes" && g.target === thisMonth);
  const otherGoals = state.goals.filter(
    (g) => !(g.period === "dia" && g.target === today) && !(g.period === "mes" && g.target === thisMonth)
  );

  const submit = (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    addGoal(title, period, period === "dia" ? today : thisMonth);
    setTitle("");
  };

  const GoalRow = ({ g, label }) => (
    <li className="flex items-center gap-3 rounded-lg px-2 py-1.5 hover:bg-hover">
      <button
        onClick={() => toggleGoal(g.id)}
        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${
          g.done ? "border-emerald-600 bg-emerald-600 text-white" : "border-line"
        }`}
      >
        {g.done && <Check size={12} />}
      </button>
      {label && <span className="shrink-0 rounded-full bg-hover px-2 py-0.5 text-[10px] uppercase tracking-wide text-soft">{label}</span>}
      <span className={`flex-1 text-sm ${g.done ? "text-soft line-through" : "text-ink"}`}>
        {g.title}
      </span>
      <button
        onClick={() => removeGoal(g.id)}
        className="rounded-lg p-1.5 text-soft hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40"
      >
        <Trash2 size={14} />
      </button>
    </li>
  );

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold text-ink">Objetivos</h1>
        <p className="text-sm text-soft">Metas do dia e do mês.</p>
      </header>

      <form onSubmit={submit} className="flex gap-2">
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Novo objetivo..."
          className="flex-1 rounded-lg border border-line bg-card px-3 py-2 text-sm text-ink outline-none focus:border-soft"
        />
        <select
          value={period}
          onChange={(e) => setPeriod(e.target.value)}
          className="rounded-lg border border-line bg-card px-2 py-2 text-sm text-ink outline-none"
        >
          <option value="dia">Hoje</option>
          <option value="mes">Este mês</option>
        </select>
        <button className="flex items-center gap-1 rounded-lg bg-ink px-4 py-2 text-sm text-app">
          <Plus size={15} /> Adicionar
        </button>
      </form>

      <section className="rounded-xl border border-line bg-card p-4">
        <h2 className="mb-2 flex items-center gap-2 text-sm font-medium text-ink">
          <Target size={15} /> Objetivos de hoje
        </h2>
        {dayGoals.length === 0 ? (
          <p className="px-2 py-1 text-sm text-soft">Nenhum objetivo para hoje.</p>
        ) : (
          <ul className="space-y-1">
            {dayGoals.map((g) => <GoalRow key={g.id} g={g} />)}
          </ul>
        )}
      </section>

      <section className="rounded-xl border border-line bg-card p-4">
        <h2 className="mb-2 flex items-center gap-2 text-sm font-medium text-ink">
          <Target size={15} /> Objetivos do mês
        </h2>
        {monthGoals.length === 0 ? (
          <p className="px-2 py-1 text-sm text-soft">Nenhum objetivo para este mês.</p>
        ) : (
          <ul className="space-y-1">
            {monthGoals.map((g) => <GoalRow key={g.id} g={g} />)}
          </ul>
        )}
      </section>

      {otherGoals.length > 0 && (
        <section className="rounded-xl border border-line bg-card p-4">
          <h2 className="mb-2 text-sm font-medium text-ink">Outros períodos</h2>
          <ul className="space-y-1">
            {otherGoals.map((g) => (
              <GoalRow
                key={g.id}
                g={g}
                label={g.target}
              />
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
