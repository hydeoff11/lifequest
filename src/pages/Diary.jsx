import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Lightbulb, NotebookPen } from "lucide-react";
import {
  averageMood,
  daysInMonth,
  formatLong,
  monthKey,
  monthLabel,
  shiftISO,
  shiftMonth,
  toISO,
  weekOf,
} from "../lib/journal";
import { MOODS, MOOD_SCORE, moodById } from "../lib/moods";
import { useStore } from "../lib/store";

function buildTips(state, today) {
  const tips = [];
  const overdue = state.plans.filter((p) => !p.done && p.due && p.due < today);
  if (overdue.length)
    tips.push(`${overdue.length} plano(s) vencido(s): revise prazos ou conclua para aliviar a semana.`);

  const lowMoodDays = state.entries.filter(
    (e) => e.mood && MOOD_SCORE[e.mood] <= 2 && e.date >= shiftISO(today, -13)
  );
  if (lowMoodDays.length >= 3)
    tips.push("Você teve vários dias difíceis na quinzena — considere aliviar a agenda ou focar em autocuidado.");

  const weekIsos = new Set(weekOf(today).map((d) => d.iso));
  const lagging = state.habits
    .filter((h) => h.active && h.goal < 7)
    .map((h) => {
      const done = Object.keys(state.checks).filter(
        (k) => k.startsWith(`${h.id}|`) && weekIsos.has(k.split("|")[1])
      ).length;
      return { h, done };
    })
    .filter(({ h, done }) => done < h.goal && h.goal - done <= 2);
  if (lagging.length)
    tips.push(`Faltam poucos dias para a meta de: ${lagging.map(({ h }) => h.name).join(", ")}.`);

  const idleDays = weekOf(today).filter((d) => !d.isFuture && !d.isToday);
  const wroteThisWeek = idleDays.some((d) => state.entries.some((e) => e.date === d.iso && (e.did || e.note)));
  if (!wroteThisWeek && state.entries.length > 0)
    tips.push("Escrever no diário nos dias em que algo acontece ajuda a ver padrões depois.");

  if (!tips.length) tips.push("Semana tranquila: aproveite para adiantar um plano ou criar um novo hábito.");
  return tips.slice(0, 3);
}

export default function Diary() {
  const { state, upsertEntry, entryFor } = useStore();
  const today = toISO();
  const [selected, setSelected] = useState(today);
  const [calMonth, setCalMonth] = useState(monthKey(today));
  const entry = entryFor(selected);
  const canGoFuture = selected < today;
  const canGoNextMonth = calMonth < monthKey(today);

  const tips = useMemo(() => buildTips(state, today), [state, today]);
  const avg = useMemo(() => averageMood(state.entries, calMonth), [state.entries, calMonth]);
  const avgMood = avg !== null ? moodById(Object.keys(MOOD_SCORE).sort((a, b) => MOOD_SCORE[a] - MOOD_SCORE[b])[Math.round(avg) - 1]) : null;

  const recorded = useMemo(() => new Map(state.entries.map((e) => [e.date, e])), [state.entries]);

  const calDays = useMemo(() => {
    const first = `${calMonth}-01`;
    const lead = (new Date(`${first}T12:00:00`).getDay() + 6) % 7; // seg=0
    const total = daysInMonth(calMonth);
    const cells = [];
    for (let i = 0; i < lead; i++) cells.push(null);
    for (let d = 1; d <= total; d++) cells.push(`${calMonth}-${String(d).padStart(2, "0")}`);
    return cells;
  }, [calMonth]);

  const setField = (field) => (e) => upsertEntry(selected, { [field]: e.target.value });

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold text-ink">Diário</h1>
        <p className="text-sm text-soft">Seu histórico dia a dia.</p>
      </header>

      <div className="flex items-center justify-between">
        <button
          onClick={() => setSelected(shiftISO(selected, -1))}
          className="rounded-lg border border-line bg-card px-3 py-1.5 text-sm text-ink hover:bg-hover"
        >
          ← Anterior
        </button>
        <span className="text-sm font-medium text-ink">{formatLong(selected)}</span>
        <button
          onClick={() => canGoFuture && setSelected(shiftISO(selected, 1))}
          disabled={!canGoFuture}
          className="rounded-lg border border-line bg-card px-3 py-1.5 text-sm text-ink hover:bg-hover disabled:opacity-40"
        >
          Próximo →
        </button>
      </div>

      <section className="rounded-xl border border-line bg-card p-4">
        <h2 className="mb-3 text-sm font-medium text-ink">Humor do dia</h2>
        <div className="flex flex-wrap gap-2">
          {MOODS.map(({ id, label, Icon }) => (
            <button
              key={id}
              onClick={() => upsertEntry(selected, { mood: entry?.mood === id ? null : id })}
              className={`flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm transition ${
                entry?.mood === id
                  ? "border-ink bg-ink text-app"
                  : "border-line bg-card text-ink hover:border-soft"
              }`}
            >
              <Icon size={14} />
              {label}
            </button>
          ))}
        </div>
      </section>

      <section className="rounded-xl border border-line bg-card p-4">
        <h2 className="mb-3 flex items-center gap-2 text-sm font-medium text-ink">
          <NotebookPen size={15} /> Registro
        </h2>
        <div className="space-y-3">
          <textarea
            value={entry?.did || ""}
            onChange={setField("did")}
            rows={4}
            placeholder="O que eu fiz neste dia..."
            className="w-full rounded-lg border border-line bg-app px-3 py-2 text-sm text-ink outline-none focus:border-soft"
          />
          <textarea
            value={entry?.note || ""}
            onChange={setField("note")}
            rows={3}
            placeholder="Anotação..."
            className="w-full rounded-lg border border-line bg-app px-3 py-2 text-sm text-ink outline-none focus:border-soft"
          />
        </div>
      </section>

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="rounded-xl border border-line bg-card p-4">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-medium text-ink">Calendário</h2>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setCalMonth(shiftMonth(calMonth, -1))}
                className="rounded-lg p-1 text-soft hover:bg-hover hover:text-ink"
              >
                <ChevronLeft size={16} />
              </button>
              <span className="min-w-28 text-center text-xs font-medium text-ink">{monthLabel(calMonth)}</span>
              <button
                onClick={() => canGoNextMonth && setCalMonth(shiftMonth(calMonth, 1))}
                disabled={!canGoNextMonth}
                className="rounded-lg p-1 text-soft hover:bg-hover hover:text-ink disabled:opacity-40"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
          <div className="mb-1 grid grid-cols-7 gap-1 text-center text-[10px] font-medium uppercase text-soft">
            {["seg", "ter", "qua", "qui", "sex", "sáb", "dom"].map((d) => (
              <span key={d}>{d}</span>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-1">
            {calDays.map((iso, i) => {
              if (!iso) return <span key={`e${i}`} />;
              const e = recorded.get(iso);
              const mood = e?.mood ? moodById(e.mood) : null;
              const isSel = iso === selected;
              const isTodayCell = iso === today;
              const hasText = e && (e.did || e.note);
              return (
                <button
                  key={iso}
                  onClick={() => setSelected(iso)}
                  className={`relative flex h-9 flex-col items-center justify-center rounded-lg border text-xs transition ${
                    isSel
                      ? "border-ink bg-ink text-app"
                      : isTodayCell
                        ? "border-ink/40 text-ink hover:bg-hover"
                        : "border-transparent text-ink hover:bg-hover"
                  }`}
                  title={formatLong(iso)}
                >
                  <span>{Number(iso.slice(8))}</span>
                  <span className="mt-0.5 flex gap-0.5">
                    {mood && <span className={`h-1.5 w-1.5 rounded-full ${mood.dot}`} />}
                    {hasText && <span className="h-1.5 w-1.5 rounded-full bg-stone-300 dark:bg-stone-600" />}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        <section className="rounded-xl border border-line bg-card p-4">
          <h2 className="mb-3 text-sm font-medium text-ink">Resumo do mês</h2>
          {avg === null ? (
            <p className="text-sm text-soft">Sem registros de humor em {monthLabel(calMonth)} ainda.</p>
          ) : (
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                {avgMood && <avgMood.Icon size={28} className="text-ink" />}
                <div>
                  <p className="text-lg font-semibold text-ink">{avgMood?.label}</p>
                  <p className="text-xs text-soft">
                    humor médio {avg.toFixed(1)}/5 em {monthLabel(calMonth)}
                  </p>
                </div>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-hover">
                <div className="h-full rounded-full bg-ink" style={{ width: `${(avg / 5) * 100}%` }} />
              </div>
            </div>
          )}
        </section>
      </div>

      <section className="rounded-xl border border-line bg-card p-4">
        <h2 className="mb-3 flex items-center gap-2 text-sm font-medium text-ink">
          <Lightbulb size={15} /> Dicas para você
        </h2>
        <ul className="space-y-2">
          {tips.map((t, i) => (
            <li key={i} className="flex gap-2 text-sm text-ink">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-ink" />
              {t}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
