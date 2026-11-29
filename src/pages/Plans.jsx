import { useState } from "react";
import { Check, ChevronDown, Link2, Plus, Trash2, X } from "lucide-react";
import DateInput from "../components/DateInput";
import { dueLabel, toISO } from "../lib/journal";
import { useStore } from "../lib/store";

const PRIORITIES = {
  baixa: { label: "Baixa", cls: "bg-hover text-soft" },
  media: { label: "Média", cls: "bg-amber-100 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300" },
  alta: { label: "Alta", cls: "bg-red-100 text-red-700 dark:bg-red-950/50 dark:text-red-300" },
};

export default function Plans() {
  const {
    state, addPlan, setPlanPriority, setPlanProgress, setPlanGoal,
    addSubtask, toggleSubtask, removeSubtask, togglePlan, removePlan,
  } = useStore();
  const today = toISO();
  const [title, setTitle] = useState("");
  const [due, setDue] = useState("");
  const [priority, setPriority] = useState("media");
  const [openId, setOpenId] = useState(null);
  const [subText, setSubText] = useState("");

  const goals = state.goals.filter((g) => !g.done);
  const goalTitle = (id) => state.goals.find((g) => g.id === id)?.title || "";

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

  const subProgress = (p) =>
    p.subtasks.length
      ? Math.round((p.subtasks.filter((s) => s.done).length / p.subtasks.length) * 100)
      : p.progress;

  const submitSubtask = (planId) => (e) => {
    e.preventDefault();
    if (!subText.trim()) return;
    addSubtask(planId, subText);
    setSubText("");
  };

  return (
    <div className="space-y-7">
      <header className="space-y-1">
        <h1 className="text-3xl font-semibold tracking-tight text-ink">Planos</h1>
        <p className="text-sm text-soft">Objetivos e compromissos com prazo, prioridade e subtarefas.</p>
      </header>

      <form onSubmit={submit} className="flex flex-col gap-3">
        <div className="flex flex-col gap-3 sm:flex-row">
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Ex: terminar projeto X, viajar..."
            className="flex-1 rounded-xl border border-line bg-card px-4 py-3 text-sm text-ink outline-none focus:border-soft transition-colors"
          />
          <div className="flex gap-3">
            <DateInput
              value={due}
              onChange={setDue}
              className="w-36 rounded-xl border border-line bg-card px-4 py-3 text-sm text-ink outline-none focus:border-soft transition-colors"
            />
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
              className="rounded-xl border border-line bg-card px-3 py-3 text-sm text-ink outline-none transition-colors"
            >
              <option value="baixa">Baixa</option>
              <option value="media">Média</option>
              <option value="alta">Alta</option>
            </select>
            <button className="flex items-center gap-2 rounded-xl bg-ink px-5 py-3 text-sm font-medium text-app hover:bg-ink/90 transition-colors">
              <Plus size={16} /> Adicionar
            </button>
          </div>
        </div>
      </form>

      {sorted.length === 0 && (
        <p className="rounded-2xl border border-dashed border-line p-10 text-center text-sm text-soft">
          Nenhum plano ainda.
        </p>
      )}

      <ul className="space-y-3">
        {sorted.map((p) => {
          const overdue = p.due && !p.done && p.due < today;
          const isOpen = openId === p.id;
          const prog = subProgress(p);
          return (
            <li
              key={p.id}
              className={`rounded-2xl border border-line bg-card px-5 py-4 shadow-sm ${p.done ? "opacity-50" : ""}`}
            >
              <div className="flex items-center gap-3">
                <button
                  onClick={() => togglePlan(p.id)}
                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-all ${
                    p.done ? "border-emerald-600 bg-emerald-600 text-white" : "border-line"
                  }`}
                  title={p.done ? "Reabrir" : "Concluir"}
                >
                  {p.done && <Check size={12} />}
                </button>
                <button
                  onClick={() => setOpenId(isOpen ? null : p.id)}
                  className="min-w-0 flex-1 text-left"
                  title="Expandir subtarefas"
                >
                  <p className={`truncate text-sm ${p.done ? "text-soft line-through" : "text-ink"}`}>
                    {p.title}
                  </p>
                </button>
                {p.goalId && (
                  <span className="hidden shrink-0 items-center gap-1.5 rounded-full bg-hover px-2.5 py-1 text-[10px] text-soft sm:flex">
                    <Link2 size={11} /> {goalTitle(p.goalId)}
                  </span>
                )}
                <select
                  value={p.priority}
                  onChange={(e) => setPlanPriority(p.id, e.target.value)}
                  className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-medium outline-none transition-colors ${PRIORITIES[p.priority].cls}`}
                >
                  <option value="baixa">Baixa</option>
                  <option value="media">Média</option>
                  <option value="alta">Alta</option>
                </select>
                <span className={`shrink-0 text-xs ${overdue ? "font-medium text-red-600" : "text-soft"}`}>
                  {p.due ? dueLabel(p.due, today) : "sem data"}
                </span>
                <button
                  onClick={() => setOpenId(isOpen ? null : p.id)}
                  className="shrink-0 rounded-xl p-2 text-soft hover:bg-hover hover:text-ink transition-colors"
                  title="Subtarefas"
                >
                  <ChevronDown size={16} className={`transition-transform ${isOpen ? "rotate-180" : ""}`} />
                </button>
                <button
                  onClick={() => removePlan(p.id)}
                  className="shrink-0 rounded-xl p-2 text-soft hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40 transition-colors"
                >
                  <Trash2 size={16} />
                </button>
              </div>

              {!p.done && (
                <div className="mt-3 flex items-center gap-3 pl-8">
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-hover">
                    <div
                      className="h-full rounded-full bg-ink transition-all duration-300"
                      style={{ width: `${prog}%` }}
                    />
                  </div>
                  {p.subtasks.length === 0 && (
                    <>
                      <input
                        type="range"
                        min="0"
                        max="100"
                        step="5"
                        value={p.progress}
                        onChange={(e) => setPlanProgress(p.id, e.target.value)}
                        className="w-28 accent-ink"
                        title={`${p.progress}%`}
                      />
                      <span className="w-10 text-right text-[11px] text-soft">{p.progress}%</span>
                    </>
                  )}
                  {p.subtasks.length > 0 && (
                    <span className="w-10 text-right text-[11px] text-soft">{prog}%</span>
                  )}
                </div>
              )}

              {isOpen && !p.done && (
                <div className="mt-4 space-y-3 border-t border-line pl-8 pt-4">
                  <div className="flex items-center gap-2">
                    <Link2 size={14} className="shrink-0 text-soft" />
                    <select
                      value={p.goalId || ""}
                      onChange={(e) => setPlanGoal(p.id, e.target.value)}
                      className="rounded-lg border border-line bg-app px-3 py-2 text-xs text-ink outline-none transition-colors"
                    >
                      <option value="">Sem objetivo vinculado</option>
                      {goals.map((g) => (
                        <option key={g.id} value={g.id}>{g.title}</option>
                      ))}
                    </select>
                  </div>

                  {p.subtasks.length > 0 && (
                    <ul className="space-y-2">
                      {p.subtasks.map((st) => (
                        <li key={st.id} className="flex items-center gap-2 text-sm animate-slide-in">
                          <button
                            onClick={() => toggleSubtask(p.id, st.id)}
                            className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-all ${
                              st.done ? "border-emerald-600 bg-emerald-600 text-white" : "border-line"
                            }`}
                          >
                            {st.done && <Check size={10} />}
                          </button>
                          <span className={`flex-1 ${st.done ? "text-soft line-through" : "text-ink"}`}>
                            {st.title}
                          </span>
                          <button
                            onClick={() => removeSubtask(p.id, st.id)}
                            className="rounded-lg p-1 text-soft hover:text-red-600 transition-colors"
                          >
                            <X size={12} />
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}

                  <form onSubmit={submitSubtask(p.id)} className="flex gap-2">
                    <input
                      value={openId === p.id ? subText : ""}
                      onChange={(e) => setSubText(e.target.value)}
                      placeholder="Adicionar subtarefa..."
                      className="flex-1 rounded-lg border border-line bg-app px-3 py-2 text-xs text-ink outline-none focus:border-soft transition-colors"
                    />
                    <button className="rounded-lg bg-ink px-3 py-2 text-xs text-app hover:bg-ink/90 transition-colors">
                      <Plus size={12} />
                    </button>
                  </form>
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
