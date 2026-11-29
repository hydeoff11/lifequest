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
    <div className="space-y-7">
      <header className="space-y-1">
        <h1 className="text-3xl font-semibold tracking-tight text-ink">Resumo da semana</h1>
        <p className="text-sm text-soft">
          {week[0].iso.split("-").reverse().join("/")} — {today.split("-").reverse().join("/")}
        </p>
      </header>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
        {cards.map((c) => (
          <div key={c.label} className="rounded-2xl border border-line bg-card p-5 shadow-sm">
            <div className="mb-3 flex items-center gap-2 text-soft">
              {c.icon}
              <span className="text-[11px] font-medium uppercase tracking-wide">{c.label}</span>
            </div>
            <p className="text-2xl font-semibold text-ink">{c.value}</p>
            <p className="mt-1 text-xs text-soft">{c.sub}</p>
          </div>
        ))}
      </div>

      <section className="rounded-2xl border border-line bg-card p-5 shadow-sm">
        <h2 className="mb-4 flex items-center gap-2 text-sm font-semibold text-ink">
          <Flame size={16} /> Consistência por dia
        </h2>
        <div className="flex gap-2">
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
                className={`flex h-16 flex-1 flex-col items-center justify-center rounded-xl border text-[10px] transition-all ${
                  d.isToday
                    ? "border-ink text-ink shadow-sm"
                    : "border-line text-soft"
                } ${d.isFuture ? "opacity-40" : ""}`}
              >
                <span className="font-medium">{d.label}</span>
                <span className="mt-1.5 flex gap-1">
                  {intensity >= 1 && <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />}
                  {intensity >= 3 && <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />}
                  {intensity >= 5 && <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />}
                </span>
              </div>
            );
          })}
        </div>
        <p className="mt-3 text-[11px] text-soft">
          Cada ponto = intensidade do dia (humor alto, escrita e hábitos marcados).
        </p>
      </section>
    </div>
  );
}
