import { useState } from "react";
import { Check, Plus, Trash2 } from "lucide-react";
import { dueLabel, toISO } from "../lib/journal";
import { useStore } from "../lib/store";

const PRIORITIES = {
  baixa: { label: "Baixa", cls: "bg-stone-100 text-stone-600 dark:bg-stone-800 dark:text-stone-300" },
  media: { label: "Média", cls: "bg-amber-100 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300" },
  alta: { label: "Alta", cls: "bg-red-100 text-red-700 dark:bg-red-950/50 dark:text-red-300" },
};

export default function Plans() {
  const { state, addPlan, setPlanPriority, setPlanProgress, togglePlan, removePlan } = useStore();
  const today = toISO();
  const [title, setTitle] = useState("");
  const [due, setDue] = useState("");
  const [priority, setPriority] = useState("media");

  const sorted = [...state.plans].sort((a, b) => {
    const rank = { alta: 0, media: 1, baixa: 2 };
    if (a.done !== b.done) return a.done ? 1 : -1;
    if (!a.done && rank[a.priority] !== rank[b.priority]) return rank[a.priority] - rank[b.priority];
    return (a.due || "9999").localeCompare(b.due || "9999");
  });

  const submit = (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    addPlan(title, due, "", priority);
    setTitle("");
    setDue("");
    setPriority("media");
  };

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold text-ink">Planos</h1>
        <p className="text-sm text-soft">Objetivos e compromissos com prazo e prioridade.</p>
      </header>

      <form onSubmit={submit} className="flex flex-col gap-2">
        <div className="flex flex-col gap-2 sm:flex-row">
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Ex: terminar projeto X, viajar..."
            className="flex-1 rounded-lg border border-line bg-card px-3 py-2 text-sm text-ink outline-none focus:border-soft"
          />
          <div className="flex gap-2">
            <input
              type="date"
              value={due}
              onChange={(e) => setDue(e.target.value)}
              className="rounded-lg border border-line bg-card px-3 py-2 text-sm text-ink outline-none focus:border-soft"
            />
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
              className="rounded-lg border border-line bg-card px-2 py-2 text-sm text-ink outline-none"
            >
              <option value="baixa">Baixa</option>
              <option value="media">Média</option>
              <option value="alta">Alta</option>
            </select>
            <button className="flex items-center gap-1 rounded-lg bg-ink px-4 py-2 text-sm text-app">
              <Plus size={15} /> Adicionar
            </button>
          </div>
        </div>
      </form>

      {sorted.length === 0 && (
        <p className="rounded-xl border border-dashed border-line p-8 text-center text-sm text-soft">
          Nenhum plano ainda.
        </p>
      )}

      <ul className="space-y-2">
        {sorted.map((p) => {
          const overdue = p.due && !p.done && p.due < today;
          return (
            <li
              key={p.id}
              className={`rounded-xl border border-line bg-card px-4 py-3 ${p.done ? "opacity-50" : ""}`}
            >
              <div className="flex items-center gap-3">
                <button
                  onClick={() => togglePlan(p.id)}
                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${
                    p.done ? "border-emerald-600 bg-emerald-600 text-white" : "border-line"
                  }`}
                  title={p.done ? "Reabrir" : "Concluir"}
                >
                  {p.done && <Check size={12} />}
                </button>
                <div className="min-w-0 flex-1">
                  <p className={`truncate text-sm ${p.done ? "text-soft line-through" : "text-ink"}`}>
                    {p.title}
                  </p>
                </div>
                <select
                  value={p.priority}
                  onChange={(e) => setPlanPriority(p.id, e.target.value)}
                  className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-medium outline-none ${PRIORITIES[p.priority].cls}`}
                >
                  <option value="baixa">Baixa</option>
                  <option value="media">Média</option>
                  <option value="alta">Alta</option>
                </select>
                <span className={`shrink-0 text-xs ${overdue ? "font-medium text-red-600" : "text-soft"}`}>
                  {p.due ? dueLabel(p.due, today) : "sem data"}
                </span>
                <button
                  onClick={() => removePlan(p.id)}
                  className="shrink-0 rounded-lg p-1.5 text-soft hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40"
                >
                  <Trash2 size={15} />
                </button>
              </div>
              {!p.done && (
                <div className="mt-2 flex items-center gap-2 pl-8">
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-hover">
                    <div
                      className="h-full rounded-full bg-ink transition-all"
                      style={{ width: `${p.progress}%` }}
                    />
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    step="5"
                    value={p.progress}
                    onChange={(e) => setPlanProgress(p.id, e.target.value)}
                    className="w-24 accent-stone-700 dark:accent-stone-300"
                    title={`${p.progress}%`}
                  />
                  <span className="w-9 text-right text-[11px] text-soft">{p.progress}%</span>
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
