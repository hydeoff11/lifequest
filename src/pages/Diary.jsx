import { useEffect, useMemo, useRef, useState } from "react";
import { BookHeart, CalendarHeart, ChevronLeft, ChevronRight, Lightbulb, Moon, PenLine, Plus, Smile, Star } from "lucide-react";
import { Card, EmptyState, MoodPicker, PageHeader, TimeInput, inputCls, primaryBtn } from "../components/ui";
import {
  averageMood,
  daysInMonth,
  fromISO,
  monthKey,
  monthLabel,
  shiftISO,
  shiftMonth,
  toISO,
  weekOf,
} from "../lib/journal";
import { MOODS, MOOD_SCORE, moodById, moodByScore } from "../lib/moods";
import { sleepHours, sleepRating } from "../lib/sleep";
import { useStore } from "../lib/store";

const WEEKDAY_INITIALS = ["S", "T", "Q", "Q", "S", "S", "D"];

const longDate = (iso) =>
  fromISO(iso).toLocaleDateString("pt-BR", { day: "numeric", month: "long", year: "numeric" });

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
  const [editing, setEditing] = useState(false);
  const [calMonth, setCalMonth] = useState(monthKey(today));
  const entry = entryFor(selected);
  const hasContent = Boolean(
    entry && (entry.mood || entry.did || entry.note || entry.sleepStart || entry.sleepEnd || entry.sleepQuality)
  );
  const canGoNextMonth = calMonth < monthKey(today);

  const tips = useMemo(() => buildTips(state, today), [state, today]);
  const avg = useMemo(() => averageMood(state.entries, calMonth), [state.entries, calMonth]);
  const avgMood = moodByScore(avg);
  const recorded = useMemo(() => new Map(state.entries.map((e) => [e.date, e])), [state.entries]);

  const calDays = useMemo(() => {
    const lead = (fromISO(`${calMonth}-01`).getDay() + 6) % 7; // seg=0
    const prevKey = shiftMonth(calMonth, -1);
    const prevTotal = daysInMonth(prevKey);
    const total = daysInMonth(calMonth);
    const cells = [];
    for (let i = lead - 1; i >= 0; i--) cells.push({ outside: true, day: prevTotal - i });
    for (let d = 1; d <= total; d++) cells.push({ iso: `${calMonth}-${String(d).padStart(2, "0")}`, day: d });
    let next = 1;
    while (cells.length % 7) cells.push({ outside: true, day: next++ });
    return cells;
  }, [calMonth]);

  const select = (iso) => {
    setSelected(iso);
    setEditing(false);
    setLocalFields({});
  };

  const startToday = () => {
    setSelected(today);
    setCalMonth(monthKey(today));
    setEditing(true);
  };

  const setField = (field) => (e) => {
    const value = e.target.value;
    setLocalFields((prev) => ({ ...prev, [field]: value }));
    if (debounceTimers.current[field]) clearTimeout(debounceTimers.current[field]);
    debounceTimers.current[field] = setTimeout(() => {
      upsertEntry(selected, { [field]: value });
    }, 500);
  };

  const [localFields, setLocalFields] = useState({});
  const debounceTimers = useRef({});

  // Sync local fields when entry changes from remote
  useEffect(() => {
    setLocalFields({});
  }, [entry?.id, entry?.did, entry?.note, entry?.sleepStart, entry?.sleepEnd, entry?.sleepQuality]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Diário"
        subtitle="Sua coleção de dias"
        action={
          <button onClick={startToday} className={primaryBtn}>
            <Plus size={18} /> Nova entrada
          </button>
        }
      />

      <div className="grid grid-cols-1 items-start gap-6 md:grid-cols-[minmax(0,20rem)_minmax(0,1fr)]">
        <section className="min-w-0 rounded-3xl border border-line bg-card p-4 shadow-sm sm:p-5" aria-label="Calendário">
          <div className="mb-4 flex items-center justify-between">
            <button
              onClick={() => setCalMonth(shiftMonth(calMonth, -1))}
              aria-label="Mês anterior"
              className="rounded-xl p-2 text-soft transition-colors duration-200 hover:bg-hover hover:text-ink"
            >
              <ChevronLeft size={18} />
            </button>
            <p className="font-journal text-lg font-semibold text-ink">{monthLabel(calMonth)}</p>
            <button
              onClick={() => canGoNextMonth && setCalMonth(shiftMonth(calMonth, 1))}
              disabled={!canGoNextMonth}
              aria-label="Próximo mês"
              className="rounded-xl p-2 text-soft transition-colors duration-200 hover:bg-hover hover:text-ink disabled:opacity-30 disabled:hover:bg-transparent"
            >
              <ChevronRight size={18} />
            </button>
          </div>
          <div className="mb-2 grid grid-cols-7 text-center text-[10px] font-semibold text-soft/70">
            {WEEKDAY_INITIALS.map((d, i) => (
              <span key={i}>{d}</span>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-1">
            {calDays.map((cell, i) => {
              if (cell.outside)
                return (
                  <span key={`o${i}`} className="flex h-10 items-center justify-center text-sm text-soft/25 md:h-auto md:aspect-square">
                    {cell.day}
                  </span>
                );
              const e = recorded.get(cell.iso);
              const mood = e?.mood ? moodById(e.mood) : null;
              const isSel = cell.iso === selected;
              const isFuture = cell.iso > today;
              const isTodayCell = cell.iso === today;
              return (
                <button
                  key={cell.iso}
                  onClick={() => select(cell.iso)}
                  disabled={isFuture}
                  aria-label={longDate(cell.iso)}
                  aria-pressed={isSel}
                  className={`relative flex h-10 flex-col md:h-auto md:aspect-square items-center justify-center rounded-xl text-sm transition-all duration-200 ${
                    isSel
                      ? "bg-accent font-semibold text-on-accent shadow-md shadow-accent/25"
                      : isFuture
                        ? "text-soft/30"
                        : isTodayCell
                          ? "font-semibold text-accent hover:bg-hover"
                          : "text-soft hover:bg-hover hover:text-ink"
                  }`}
                >
                  {cell.day}
                  {(mood || e?.did || e?.note) && (
                    <span
                      className="absolute bottom-1 h-1.5 w-1.5 rounded-full"
                      style={{ backgroundColor: isSel ? "var(--on-accent)" : mood?.color || "var(--soft)" }}
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </section>

        <section className="min-h-full min-w-0 rounded-3xl border border-line bg-card p-5 shadow-sm sm:p-7">
          <h2 className="mb-6 flex items-center gap-2.5 font-journal text-lg font-semibold text-ink sm:text-xl">
            <CalendarHeart size={20} className="text-accent" aria-hidden="true" />
            {longDate(selected)}
          </h2>

          {!hasContent && !editing ? (
            <EmptyState icon={BookHeart} title="Nenhum registro neste dia" text="Todo dia tem uma história. Escreva a deste.">
              <button onClick={() => setEditing(true)} className={`${primaryBtn} mx-auto`}>
                <PenLine size={16} /> Escrever
              </button>
            </EmptyState>
          ) : (
            <div className="space-y-5 animate-fade-in">
              <div>
                <p className="mb-3 text-sm font-medium text-soft">Humor do dia</p>
                <MoodPicker
                  compact
                  moods={MOODS}
                  value={entry?.mood}
                  onChange={(mood) => upsertEntry(selected, { mood })}
                />
              </div>

              <div className="rounded-2xl border border-line bg-field/50 p-4">
                <p className="mb-3 flex items-center gap-2 text-sm font-medium text-soft">
                  <Moon size={15} className="text-accent" /> Sono
                </p>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="sleep-start" className="mb-1.5 block text-xs text-soft">Foi dormir</label>
                    <TimeInput
                      id="sleep-start"
                      value={localFields.sleepStart ?? entry?.sleepStart ?? ""}
                      onChange={(v) => {
                        setLocalFields((prev) => ({ ...prev, sleepStart: v }));
                        if (debounceTimers.current.sleepStart) clearTimeout(debounceTimers.current.sleepStart);
                        debounceTimers.current.sleepStart = setTimeout(() => {
                          upsertEntry(selected, { sleepStart: v });
                        }, 500);
                      }}
                    />
                  </div>
                  <div>
                    <label htmlFor="sleep-end" className="mb-1.5 block text-xs text-soft">Acordou</label>
                    <TimeInput
                      id="sleep-end"
                      value={localFields.sleepEnd ?? entry?.sleepEnd ?? ""}
                      onChange={(v) => {
                        setLocalFields((prev) => ({ ...prev, sleepEnd: v }));
                        if (debounceTimers.current.sleepEnd) clearTimeout(debounceTimers.current.sleepEnd);
                        debounceTimers.current.sleepEnd = setTimeout(() => {
                          upsertEntry(selected, { sleepEnd: v });
                        }, 500);
                      }}
                    />
                  </div>
                </div>
                {(() => {
                  const h = sleepHours(localFields.sleepStart ?? entry?.sleepStart, localFields.sleepEnd ?? entry?.sleepEnd);
                  const rating = sleepRating(h, localFields.sleepQuality ?? entry?.sleepQuality, localFields.sleepStart ?? entry?.sleepStart);
                  if (!h) return null;
                  return (
                    <div className="mt-3 flex items-center justify-between rounded-xl bg-card px-3 py-2 text-sm">
                      <span className="text-soft">{h}h dormidas</span>
                      {rating && (
                        <span className="font-medium" style={{ color: rating.color }}>{rating.label}</span>
                      )}
                    </div>
                  );
                })()}
                <div className="mt-3">
                  <p className="mb-2 text-xs text-soft">Qualidade do sono</p>
                  <div className="flex gap-1.5">
                    {[1, 2, 3, 4, 5].map((q) => {
                      const current = localFields.sleepQuality ?? entry?.sleepQuality;
                      const isSelected = Number(current) === q;
                      const isFilled = Number(current) >= q;
                      return (
                        <button
                          key={q}
                          type="button"
                          onClick={() => upsertEntry(selected, { sleepQuality: isSelected && Number(current) === q ? null : q })}
                          aria-label={`${q} de 5`}
                          className="rounded-xl p-1.5 transition-transform duration-200 hover:scale-110"
                        >
                          <Star
                            size={26}
                            className="transition-colors duration-200"
                            fill={isFilled ? "var(--accent)" : "none"}
                            color={isFilled ? "var(--accent)" : "var(--line)"}
                            strokeWidth={1.5}
                          />
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div>
                <label htmlFor="diary-did" className="mb-2 block text-sm font-medium text-soft">O que eu fiz</label>
                <textarea
                  id="diary-did"
                  value={localFields.did ?? entry?.did ?? ""}
                  onChange={setField("did")}
                  rows={5}
                  placeholder="Querido diário, hoje eu..."
                  className={`${inputCls} resize-none leading-relaxed`}
                />
              </div>
              <div>
                <label htmlFor="diary-note" className="mb-2 block text-sm font-medium text-soft">Anotação</label>
                <textarea
                  id="diary-note"
                  value={localFields.note ?? entry?.note ?? ""}
                  onChange={setField("note")}
                  rows={3}
                  placeholder="Lembretes, ideias..."
                  className={`${inputCls} resize-none`}
                />
              </div>
              <p className="text-right text-xs text-soft/70">Salvo automaticamente</p>
            </div>
          )}
        </section>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <Card icon={Smile} title="Resumo do mês" subtitle={monthLabel(calMonth)}>
          {avg === null ? (
            <p className="text-sm text-soft">Sem registros de humor neste mês ainda.</p>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <span className="h-10 w-10 rounded-full" style={{ backgroundColor: avgMood?.color }} aria-hidden="true" />
                <div>
                  <p className="font-journal text-xl font-semibold text-ink">{avgMood?.label}</p>
                  <p className="text-sm text-soft">humor médio {avg.toFixed(1)}/5</p>
                </div>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-field">
                <div className="h-full rounded-full bg-accent transition-all duration-500" style={{ width: `${(avg / 5) * 100}%` }} />
              </div>
            </div>
          )}
        </Card>

        <Card icon={Lightbulb} title="Dicas para você" subtitle="Pequenos empurrões gentis">
          <ul className="space-y-3">
            {tips.map((t, i) => (
              <li key={i} className="flex gap-3 text-sm leading-relaxed text-ink animate-slide-in">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" aria-hidden="true" />
                {t}
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  );
}
