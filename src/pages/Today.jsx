import { useEffect, useRef, useState } from "react";
import { BookHeart, CircleCheck, Heart, ListTodo, Moon, Plus, Star, Target, Trash2 } from "lucide-react";
import { Card, CheckBox, EmptyState, MoodPicker, PageHeader, inputCls, primaryBtn } from "../components/ui";
import { dueLabel, fromISO, monthKey, toISO } from "../lib/journal";
import { MOODS } from "../lib/moods";
import { quoteOfTheDay } from "../lib/quotes";
import { sleepHours, sleepRating } from "../lib/sleep";
import { useStore } from "../lib/store";

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return "Bom dia";
  if (h < 18) return "Boa tarde";
  return "Boa noite";
}

function longDate(iso) {
  return fromISO(iso).toLocaleDateString("pt-BR", { day: "numeric", month: "long", year: "numeric" });
}

export default function Today() {
  const { state, toggleCheck, isChecked, upsertEntry, entryFor, addHabit, removeHabit, toggleGoal } = useStore();
  const today = toISO();
  const entry = entryFor(today);
  const [habitName, setHabitName] = useState("");

  const activeHabits = state.habits.filter((h) => h.active);
  const doneCount = activeHabits.filter((h) => isChecked(h.id, today)).length;
  const upcomingPlans = state.plans
    .filter((p) => !p.done)
    .sort((a, b) => (a.due || "9999").localeCompare(b.due || "9999"))
    .slice(0, 4);
  const todayGoals = state.goals.filter((g) => g.period === "dia" && g.target === today);
  const monthGoals = state.goals.filter((g) => g.period === "mes" && g.target === monthKey(today));
  const goals = [...todayGoals.map((g) => ({ ...g, tag: "hoje" })), ...monthGoals.map((g) => ({ ...g, tag: "mês" }))];

  const setField = (field) => (e) => {
    const value = e.target.value;
    // Update local state immediately for responsiveness
    setLocalFields((prev) => ({ ...prev, [field]: value }));
    // Debounce store update
    if (debounceTimers.current[field]) clearTimeout(debounceTimers.current[field]);
    debounceTimers.current[field] = setTimeout(() => {
      upsertEntry(today, { [field]: value });
    }, 500);
  };

  const [localFields, setLocalFields] = useState({});
  const debounceTimers = useRef({});

  // Sync local fields when entry changes from remote
  useEffect(() => {
    setLocalFields({});
  }, [entry?.id, entry?.did, entry?.note]);

  const submitHabit = (e) => {
    e.preventDefault();
    if (!habitName.trim()) return;
    addHabit(habitName);
    setHabitName("");
  };

  const habitForm = (
    <form onSubmit={submitHabit} className="flex gap-3">
      <label htmlFor="today-habit" className="sr-only">Novo hábito</label>
      <input
        id="today-habit"
        value={habitName}
        onChange={(e) => setHabitName(e.target.value)}
        placeholder={activeHabits.length ? "Adicionar hábito..." : "Ex: ler 20 min, treinar..."}
        className={inputCls}
      />
      <button className={`${primaryBtn} px-4`} aria-label="Adicionar hábito">
        <Plus size={18} />
      </button>
    </form>
  );

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow={greeting()}
        title={longDate(today)}
        subtitle={`${doneCount} de ${activeHabits.length} hábitos feitos até agora.`}
      />

      <p className="border-l-2 border-accent/60 pl-4 font-journal text-base italic leading-relaxed text-soft">
        {`“${quoteOfTheDay()}”`}
      </p>

      <Card icon={Heart} title="Como você está?" subtitle="Um check-in gentil consigo mesmo">
        <MoodPicker moods={MOODS} value={entry?.mood} onChange={(mood) => upsertEntry(today, { mood })} />
        <label htmlFor="today-note" className="sr-only">Nota sobre o dia</label>
        <textarea
          id="today-note"
          value={localFields.note ?? entry?.note ?? ""}
          onChange={setField("note")}
          rows={3}
          placeholder="Uma nota sobre o seu dia..."
          className={`${inputCls} mt-5 resize-none`}
        />
        <p className="mt-2 text-right text-xs text-soft/70">Salvo automaticamente</p>
      </Card>

      {/* Sleep summary — read-only, edit in Diary */}
      {(() => {
        const h = sleepHours(entry?.sleepStart, entry?.sleepEnd);
        const rating = sleepRating(h, entry?.sleepQuality, entry?.sleepStart);
        if (!h && !rating) return null;
        return (
          <Card icon={Moon} title="Sono" subtitle="Última noite">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-5">
                {h && (
                  <div className="text-center">
                    <p className="font-journal text-3xl font-semibold leading-none text-ink">{h}h</p>
                    <p className="mt-1 text-xs text-soft">dormidas</p>
                  </div>
                )}
                {rating && (
                  <div className="flex flex-col items-center gap-1.5">
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((q) => (
                        <Star
                          key={q}
                          size={18}
                          fill={rating.score >= q ? rating.color : "none"}
                          color={rating.score >= q ? rating.color : "var(--line)"}
                          strokeWidth={1.5}
                        />
                      ))}
                    </div>
                    <span className="text-xs font-semibold" style={{ color: rating.color }}>{rating.label}</span>
                  </div>
                )}
              </div>
              <p className="shrink-0 text-right text-xs leading-relaxed text-soft/70">
                {entry?.sleepStart && entry?.sleepEnd && (
                  <>{entry.sleepStart} → {entry.sleepEnd}<br /></>
                )}
                edite no Diário
              </p>
            </div>
          </Card>
        );
      })()}

      {goals.length > 0 && (
        <Card icon={Target} title="Objetivos" subtitle={`${goals.filter((g) => g.done).length} de ${goals.length} alcançados`}>
          <ul className="space-y-1">
            {goals.map((g) => (
              <li key={g.id} className="animate-slide-in">
                <button
                  onClick={() => toggleGoal(g.id)}
                  className="flex w-full items-center gap-4 rounded-2xl px-3 py-3 text-left text-sm transition-colors duration-200 hover:bg-hover"
                >
                  <CheckBox checked={g.done} />
                  <span className={g.done ? "text-soft line-through" : "text-ink"}>{g.title}</span>
                  <span className="ml-auto rounded-full bg-hover px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-soft">
                    {g.tag}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </Card>
      )}

      <Card icon={CircleCheck} title="Hábitos de hoje" subtitle={`${doneCount} de ${activeHabits.length} concluídos`}>
        {activeHabits.length === 0 ? (
          <EmptyState
            icon={Plus}
            title="Nenhum hábito ainda"
            text="Adicione um hábito abaixo ou na aba Hábitos para começar a acompanhar seus rituais diários."
          >
            {habitForm}
          </EmptyState>
        ) : (
          <>
            <ul className="space-y-1">
              {activeHabits.map((h) => {
                const checked = isChecked(h.id, today);
                return (
                  <li key={h.id} className="group flex items-center gap-2 animate-slide-in">
                    <button
                      onClick={() => toggleCheck(h.id, today)}
                      aria-pressed={checked}
                      className={`flex flex-1 items-center gap-4 rounded-2xl px-3 py-3 text-left text-sm transition-all duration-200 ${
                        checked ? "bg-sage/10" : "hover:bg-hover"
                      }`}
                    >
                      <CheckBox checked={checked} />
                      <span className={checked ? "text-soft line-through" : "text-ink"}>{h.name}</span>
                    </button>
                    <button
                      onClick={() => removeHabit(h.id)}
                      title="Remover hábito"
                      aria-label={`Remover ${h.name}`}
                      className="shrink-0 rounded-xl p-2 text-soft/50 transition-colors duration-200 hover:bg-hover hover:text-accent"
                    >
                      <Trash2 size={16} />
                    </button>
                  </li>
                );
              })}
            </ul>
            <div className="mt-5">{habitForm}</div>
          </>
        )}
      </Card>

      <Card icon={BookHeart} title="Diário rápido" subtitle="Algumas palavras para lembrar de hoje">
        <label htmlFor="today-did" className="sr-only">O que eu fiz hoje</label>
        <textarea
          id="today-did"
          value={localFields.did ?? entry?.did ?? ""}
          onChange={setField("did")}
          rows={5}
          placeholder="Querido diário, hoje eu..."
          className={`${inputCls} resize-none leading-relaxed`}
        />
        <p className="mt-2 text-right text-xs text-soft/70">Salvo automaticamente</p>
      </Card>

      {upcomingPlans.length > 0 && (
        <Card icon={ListTodo} title="Próximos planos" subtitle="O que vem pela frente">
          <ul className="divide-y divide-line">
            {upcomingPlans.map((p) => (
              <li key={p.id} className="flex items-center justify-between gap-4 py-3 text-sm animate-slide-in">
                <span className="text-ink">{p.title}</span>
                <span className="shrink-0 rounded-full bg-hover px-2.5 py-0.5 text-xs text-soft">{dueLabel(p.due, today)}</span>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  );
}
