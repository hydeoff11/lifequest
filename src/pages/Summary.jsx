import { BarChart3, BookOpen, CheckCircle2, Flame, ListChecks, Target } from "lucide-react";
import { weeklySummary } from "../lib/coaching";
import { toISO, weekOf } from "../lib/journal";
import { MOOD_SCORE, moodById } from "../lib/moods";
import { useStore } from "../lib/store";

const MOOD_ID_BY_SCORE = Object.keys(MOOD_SCORE).sort((a, b) => MOOD_SCORE[a] - MOOD_SCORE[b]);

export default function Summary() {
  const { state } = useStore();
  const today = toISO();
  const s = weeklySummary(state, today);
  const week = weekOf(today);
  const avgMood = s.avgMood !== null ? moodById(MOOD_ID_BY_SCORE[Math.round(s.avgMood) - 1]) : null;
  const habitPct = s.habitDone.total ? Math.round((s.habitDone.done / s.habitDone.total) * 100) : 0;

  const cards = [
    {
      icon: avgMood ? <avgMood.Icon size={18} /> : <BarChart3 size={18} />,
      label: "Humor médio",
      value: avgMood ? avgMood.label : "—",
      sub: s.avgMood !== null ? `${s.avgMood.toFixed(1)}/5 na semana` : "sem registros",
    },
    {
      icon: <ListChecks size={18} />,
      label: "Hábitos cumpridos",
      value: `${s.habitDone.done}/${s.habitDone.total}`,
      sub: `${habitPct}% da meta semanal`,
    },
    {
      icon: <CheckCircle2 size={18} />,
      label: "Planos concluídos",
      value: s.plansDone,
      sub: `${s.plansActive} em andamento`,
    },
    {
      icon: <Target size={18} />,
      label: "Objetivos batidos",
      value: s.goalsDone,
      sub: `${state.goals.length} no total`,
    },
    {
      icon: <BookOpen size={18} />,
      label: "Dias com escrita",
      value: s.entriesWithText,
      sub: `de ${s.daysCount} dias`,
    },
  ];

  return (
    <div className="space-y-8">
      <header className="space-y-2">
        <h1 className="font-journal text-4xl font-semibold tracking-tight text-ink">Resumo da semana</h1>
        <p className="text-base text-soft">
          {week[0].iso.split("-").reverse().join("/")} — {today.split("-").reverse().join("/")}
        </p>
      </header>

      <div className="grid grid-cols-2 gap-5 sm:grid-cols-3">
        {cards.map((c) => (
          <div key={c.label} className="rounded-3xl border-2 border-line bg-card p-6 shadow-sm">
            <div className="mb-4 flex items-center gap-3 text-soft">
              {c.icon}
              <span className="text-xs font-bold uppercase tracking-wide">{c.label}</span>
            </div>
            <p className="text-3xl font-bold text-ink">{c.value}</p>
            <p className="mt-2 text-sm text-soft">{c.sub}</p>
          </div>
        ))}
      </div>

      <section className="rounded-3xl border-2 border-line bg-card p-6 shadow-sm">
        <h2 className="mb-5 flex items-center gap-3 text-lg font-semibold text-ink">
          <Flame size={18} /> Consistência por dia
        </h2>
        <div className="flex gap-3">
          {week.map((d) => {
            const dayEntries = state.entries.filter((e) => e.date === d.iso);
            const mood = dayEntries.find((e) => e.mood)?.mood;
            const checks = Object.keys(state.checks).filter((k) => k.endsWith(`|${d.iso}`)).length;
            const wrote = dayEntries.some((e) => e.did || e.note);
            const intensity = mood ? MOOD_SCORE[mood] : wrote ? 3 : checks > 0 ? 2 : 0;
            return (
              <div
                key={d.iso}
                title={`${d.iso} — humor: ${mood || "—"}, hábitos: ${checks}, escrito: ${wrote ? "sim" : "não"}`}
                className={`flex h-20 flex-1 flex-col items-center justify-center rounded-2xl border-2 text-[10px] transition-all duration-200 ${
                  d.isToday
                    ? "bg-accent text-ink shadow-sm"
                    : "border-line text-soft"
                } ${d.isFuture ? "opacity-40" : ""}`}
              >
                <span className="font-bold">{d.label}</span>
                <span className="mt-2 flex gap-1.5">
                  {intensity >= 1 && <span className="h-2 w-2 rounded-full bg-sage-500" />}
                  {intensity >= 3 && <span className="h-2 w-2 rounded-full bg-sage-500" />}
                  {intensity >= 5 && <span className="h-2 w-2 rounded-full bg-sage-500" />}
                </span>
              </div>
            );
          })}
        </div>
        <p className="mt-4 text-xs text-soft">
          Cada ponto = intensidade do dia (humor alto, escrita e hábitos marcados).
        </p>
      </section>
    </div>
  );
}
