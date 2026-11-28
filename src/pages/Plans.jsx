import { useState } from "react";
import { Check, Plus, Trash2 } from "lucide-react";
import { dueLabel, toISO } from "../lib/journal";
import { useStore } from "../lib/store";

export default function Plans() {
  const { state, addPlan, togglePlan, removePlan } = useStore();
  const today = toISO();
  const [title, setTitle] = useState("");
  const [due, setDue] = useState("");

  const sorted = [...state.plans].sort((a, b) => {
    if (a.done !== b.done) return a.done ? 1 : -1;
    return (a.due || "9999").localeCompare(b.due || "9999");
  });

  const submit = (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    addPlan(title, due);
    setTitle("");
    setDue("");
  };

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold text-stone-900">Planos</h1>
        <p className="text-sm text-stone-500">Objetivos e compromissos com prazo.</p>
      </header>

      <form onSubmit={submit} className="flex flex-col gap-2 sm:flex-row">
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Ex: terminar projeto X, viajar..."
          className="flex-1 rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm outline-none focus:border-stone-400"
        />
        <div className="flex gap-2">
          <input
            type="date"
            value={due}
            onChange={(e) => setDue(e.target.value)}
            className="rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm outline-none focus:border-stone-400"
          />
          <button className="flex items-center gap-1 rounded-lg bg-stone-900 px-4 py-2 text-sm text-white">
            <Plus size={15} /> Adicionar
          </button>
        </div>
      </form>

      {sorted.length === 0 && (
        <p className="rounded-xl border border-dashed border-stone-300 p-8 text-center text-sm text-stone-400">
          Nenhum plano ainda.
        </p>
      )}

      <ul className="space-y-2">
        {sorted.map((p) => {
          const overdue = p.due && !p.done && p.due < today;
          return (
            <li
              key={p.id}
              className={`flex items-center gap-3 rounded-xl border border-stone-200 bg-white px-4 py-3 ${
                p.done ? "opacity-50" : ""
              }`}
            >
              <button
                onClick={() => togglePlan(p.id)}
                className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${
                  p.done ? "border-emerald-600 bg-emerald-600 text-white" : "border-stone-300"
                }`}
                title={p.done ? "Reabrir" : "Concluir"}
              >
                {p.done && <Check size={12} />}
              </button>
              <div className="min-w-0 flex-1">
                <p className={`truncate text-sm ${p.done ? "line-through" : "text-stone-900"}`}>
                  {p.title}
                </p>
                {p.note && <p className="truncate text-xs text-stone-400">{p.note}</p>}
              </div>
              <span
                className={`shrink-0 text-xs ${
                  overdue ? "font-medium text-red-600" : "text-stone-500"
                }`}
              >
                {p.due ? dueLabel(p.due, today) : "sem data"}
              </span>
              <button
                onClick={() => removePlan(p.id)}
                className="shrink-0 rounded-lg p-1.5 text-stone-300 hover:bg-red-50 hover:text-red-600"
              >
                <Trash2 size={15} />
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
