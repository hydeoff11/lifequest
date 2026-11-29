import { useState } from "react";
import { Check, ChevronDown, Link2, ListTodo, Plus, Trash2, X } from "lucide-react";
import DateInput from "../components/DateInput";
import { Card, EmptyState, PageHeader } from "../components/ui";
import { dueLabel, toISO } from "../lib/journal";
import { useStore } from "../lib/store";

const PRIORITIES = {
  baixa: { label: "Baixa", cls: "bg-hover text-soft" },
  media: { label: "Média", cls: "bg-accent-soft text-accent" },
  alta: { label: "Alta", cls: "bg-accent text-on-accent" },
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
    <div className="space-y-8">
      <PageHeader title="Planos" subtitle="Compromissos com prazo, prioridade e subtarefas" />

      <Card icon={ListTodo} title="Novo plano" subtitle="O que você quer tirar do papel?">
      <form onSubmit={submit} className="flex flex-col gap-4">
        <div className="flex flex-col gap-4 sm:flex-row">
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Ex: terminar projeto X, viajar..."
            className="flex-1 rounded-2xl border border-transparent bg-field px-4 py-3 text-sm text-ink placeholder:text-soft/60 outline-none transition-colors duration-200 focus:border-accent/60"
          />
          <div className="grid grid-cols-2 gap-3 sm:flex">
            <DateInput
              value={due}
              onChange={setDue}
              className="w-full min-w-0 sm:w-40 rounded-2xl border border-transparent bg-field px-4 py-3 text-sm text-ink placeholder:text-soft/60 outline-none transition-colors duration-200 focus:border-accent/60"
            />
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
              className="w-full min-w-0 rounded-2xl border border-transparent bg-field px-4 py-3 text-sm text-ink outline-none transition-colors duration-200 focus:border-accent/60 sm:w-auto"
            >
              <option value="baixa">Baixa</option>
              <option value="media">Média</option>
              <option value="alta">Alta</option>
            </select>
            <button className="col-span-2 flex items-center justify-center gap-2 rounded-2xl bg-accent px-5 py-3 text-sm font-semibold text-on-accent shadow-sm shadow-accent/20 transition-all duration-200 hover:brightness-110">
              <Plus size={18} /> Adicionar
            </button>
          </div>
        </div>
      </form>
      </Card>

      {sorted.length === 0 && (
        <Card><EmptyState icon={ListTodo} title="Nenhum plano ainda" text="Planos são passos maiores, com prazo. Adicione o primeiro acima." /></Card>
      )}

      <ul className="space-y-4">
        {sorted.map((p) => {
          const overdue = p.due && !p.done && p.due < today;
          const isOpen = openId === p.id;
          const prog = subProgress(p);
          return (
            <li
              key={p.id}
              className={`rounded-3xl border border-line bg-card px-6 py-5 shadow-sm ${p.done ? "opacity-50" : ""}`}
            >
              <div className="flex items-center gap-4">
                <button
                  onClick={() => togglePlan(p.id)}
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-xl border-2 transition-all duration-200 ${
                    p.done ? "border-sage bg-sage text-on-accent" : "border-line"
                  }`}
                  title={p.done ? "Reabrir" : "Concluir"}
                >
                  {p.done && <Check size={14} />}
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
                  <span className="hidden shrink-0 items-center gap-2 rounded-full bg-hover px-3 py-1 text-[10px] text-soft sm:flex">
                    <Link2 size={12} /> {goalTitle(p.goalId)}
                  </span>
                )}
                <select
                  value={p.priority}
                  onChange={(e) => setPlanPriority(p.id, e.target.value)}
                  className={`shrink-0 rounded-full px-3 py-1.5 text-[11px] font-semibold outline-none transition-colors duration-200 ${PRIORITIES[p.priority].cls}`}
                >
                  <option value="baixa">Baixa</option>
                  <option value="media">Média</option>
                  <option value="alta">Alta</option>
                </select>
                <span className={`shrink-0 text-sm ${overdue ? "font-semibold text-accent" : "text-soft"}`}>
                  {p.due ? dueLabel(p.due, today) : "sem data"}
                </span>
                <button
                  onClick={() => setOpenId(isOpen ? null : p.id)}
                  className="shrink-0 rounded-2xl p-2.5 text-soft hover:bg-hover hover:text-ink transition-colors duration-200"
                  title="Subtarefas"
                >
                  <ChevronDown size={18} className={`transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`} />
                </button>
                <button
                  onClick={() => removePlan(p.id)}
                  className="shrink-0 rounded-2xl p-2.5 text-soft hover:bg-hover hover:text-accent transition-colors duration-200"
                >
                  <Trash2 size={18} />
                </button>
              </div>

              {!p.done && (
                <div className="mt-4 flex items-center gap-4 pl-10">
                  <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-hover">
                    <div
                      className="h-full rounded-full bg-accent transition-all duration-300"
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
                        className="w-32 accent-accent"
                        title={`${p.progress}%`}
                      />
                      <span className="w-12 text-right text-sm text-soft">{p.progress}%</span>
                    </>
                  )}
                  {p.subtasks.length > 0 && (
                    <span className="w-12 text-right text-sm text-soft">{prog}%</span>
                  )}
                </div>
              )}

              {isOpen && !p.done && (
                <div className="mt-5 space-y-4 border-t border-line pl-10 pt-5">
                  <div className="flex items-center gap-3">
                    <Link2 size={15} className="shrink-0 text-soft" />
                    <select
                      value={p.goalId || ""}
                      onChange={(e) => setPlanGoal(p.id, e.target.value)}
                      className="rounded-xl border border-transparent bg-field px-3 py-2 text-xs text-ink outline-none transition-colors duration-200"
                    >
                      <option value="">Sem objetivo vinculado</option>
                      {goals.map((g) => (
                        <option key={g.id} value={g.id}>{g.title}</option>
                      ))}
                    </select>
                  </div>

                  {p.subtasks.length > 0 && (
                    <ul className="space-y-3">
                      {p.subtasks.map((st) => (
                        <li key={st.id} className="flex items-center gap-3 text-sm animate-slide-in">
                          <button
                            onClick={() => toggleSubtask(p.id, st.id)}
                            className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-lg border-2 transition-all duration-200 ${
                              st.done ? "border-sage bg-sage text-on-accent" : "border-line"
                            }`}
                          >
                            {st.done && <Check size={12} />}
                          </button>
                          <span className={`flex-1 ${st.done ? "text-soft line-through" : "text-ink"}`}>
                            {st.title}
                          </span>
                          <button
                            onClick={() => removeSubtask(p.id, st.id)}
                            className="rounded-lg p-1 text-soft hover:text-accent transition-colors duration-200"
                          >
                            <X size={14} />
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}

                  <form onSubmit={submitSubtask(p.id)} className="flex gap-3">
                    <input
                      value={openId === p.id ? subText : ""}
                      onChange={(e) => setSubText(e.target.value)}
                      placeholder="Adicionar subtarefa..."
                      className="flex-1 rounded-xl border border-transparent bg-field px-3 py-2 text-xs text-ink outline-none focus:border-accent/60 transition-colors duration-200"
                    />
                    <button className="rounded-xl bg-accent px-4 py-2 text-xs font-semibold text-on-accent hover:brightness-110 transition-colors duration-200">
                      <Plus size={14} />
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
