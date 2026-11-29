import { BookHeart, CircleCheck, Flame, Moon, Smile, Target, TrendingUp } from "lucide-react";
import { Card, EmptyState, IconTile, PageHeader } from "../components/ui";
import { shiftISO, toISO } from "../lib/journal";
import { MOOD_SCORE, moodById, moodByScore } from "../lib/moods";
import { sleepStats, sleepMoodCorrelation } from "../lib/sleep";
import { useStore } from "../lib/store";

const DAYS = 30;

function activityStreak(state, today) {
  const active = new Set(state.entries.filter((e) => e.mood || e.did || e.note).map((e) => e.date));
  Object.keys(state.checks).forEach((k) => active.add(k.split("|")[1]));
  let cursor = active.has(today) ? today : shiftISO(today, -1);
  let count = 0;
  while (active.has(cursor)) {
    count += 1;
    cursor = shiftISO(cursor, -1);
  }
  return count;
}

function StatCard({ icon, value, label, sub }) {
  return (
    <div className="rounded-3xl border border-line bg-card p-5 shadow-sm">
      <IconTile icon={icon} />
      <p className="mt-5 font-journal text-3xl font-semibold text-ink">{value}</p>
      <p className="text-sm text-ink/80">{label}</p>
      <p className="text-xs text-soft">{sub}</p>
    </div>
  );
}

export default function Summary() {
  const { state } = useStore();
  const today = toISO();
  const days = Array.from({ length: DAYS }, (_, i) => shiftISO(today, i - (DAYS - 1)));
  const daySet = new Set(days);

  const entryByDate = new Map(state.entries.map((e) => [e.date, e]));
  const moods = days.map((d) => entryByDate.get(d)?.mood || null);
  const scored = moods.filter(Boolean);
  const avgScore = scored.length ? scored.reduce((a, m) => a + MOOD_SCORE[m], 0) / scored.length : null;
  const avgMood = moodByScore(avgScore);

  const checksInRange = Object.keys(state.checks).filter((k) => daySet.has(k.split("|")[1]));
  const entriesWithText = state.entries.filter((e) => e.did || e.note).length;
  const goalsDone = state.goals.filter((g) => g.done).length;
  const streak = activityStreak(state, today);

  const activeHabits = state.habits.filter((h) => h.active);
  const consistency = activeHabits.map((h) => {
    const done = checksInRange.filter((k) => k.startsWith(`${h.id}|`)).length;
    const expected = Math.max(1, Math.round((h.goal / 7) * DAYS));
    return { h, done, pct: Math.min(100, Math.round((done / expected) * 100)) };
  });

  // Sleep stats for the period
  const periodEntries = state.entries.filter((e) => daySet.has(e.date));
  const sleep = sleepStats(periodEntries);
  const sleepMood = sleepMoodCorrelation(periodEntries, MOOD_SCORE);

  return (
    <div className="space-y-6">
      <PageHeader title="Resumo" subtitle="Um olhar gentil sobre os últimos 30 dias" />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard icon={Flame} value={streak} label={streak === 1 ? "Dia seguido" : "Dias seguidos"} sub="sequência atual" />
        <StatCard icon={CircleCheck} value={checksInRange.length} label="Hábitos feitos" sub="últimos 30 dias" />
        <StatCard icon={BookHeart} value={entriesWithText} label="Entradas no diário" sub="desde o início" />
        <StatCard icon={Target} value={`${goalsDone}/${state.goals.length}`} label="Objetivos" sub="alcançados" />
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card icon={Moon} title="Sono" subtitle="Suas noites registradas">
          {sleep.nights === 0 ? (
            <EmptyState icon={Moon} title="Nenhum sono registrado" text="Anote a hora de dormir e acordar no Diário para ver seu padrão de sono." />
          ) : (
            <div className="space-y-5">
              <div className="grid grid-cols-2 gap-4">
                <div className="rounded-2xl bg-field p-4 text-center">
                  <p className="font-journal text-2xl font-semibold text-ink">{sleep.avgHours}h</p>
                  <p className="text-xs text-soft">média por noite</p>
                </div>
                <div className="rounded-2xl bg-field p-4 text-center">
                  <p className="font-journal text-2xl font-semibold text-ink">{sleep.avgScore}/5</p>
                  <p className="text-xs text-soft">qualidade média</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="flex items-center gap-2 text-soft">
                  <span className="h-2 w-2 rounded-full bg-red-400" />
                  {sleep.badNights} noite(s) com menos de 6h
                </div>
                <div className="flex items-center gap-2 text-soft">
                  <span className="h-2 w-2 rounded-full bg-sage" />
                  {sleep.nights} noites registradas
                </div>
              </div>
              {sleep.bestNight && sleep.worstNight && (
                <div className="space-y-2 text-xs text-soft">
                  <p>Melhor noite: {sleep.bestNight.hours}h ({sleep.bestNight.date.split("-").reverse().join("/")})</p>
                  <p>Pior noite: {sleep.worstNight.hours}h ({sleep.worstNight.date.split("-").reverse().join("/")})</p>
                </div>
              )}
              {sleepMood.withSleepAvg !== null && sleepMood.withoutSleepAvg !== null && (
                <div className="rounded-xl border border-line bg-field/50 p-3 text-xs text-soft">
                  Humor médio com sono registrado: <span className="font-medium text-ink">{sleepMood.withSleepAvg.toFixed(1)}/5</span>
                  {" · "}sem registro: <span className="font-medium text-ink">{sleepMood.withoutSleepAvg.toFixed(1)}/5</span>
                </div>
              )}
            </div>
          )}
        </Card>

        <Card icon={Smile} title="Humor" subtitle="Seu clima emocional">
          {avgMood ? (
            <div className="mb-6 flex items-center gap-4">
              <span className="h-9 w-9 rounded-full" style={{ backgroundColor: avgMood.color }} aria-hidden="true" />
              <div>
                <p className="text-sm text-soft">Humor médio</p>
                <p className="font-journal text-lg font-semibold text-ink">{avgMood.label}</p>
              </div>
            </div>
          ) : (
            <p className="mb-6 text-sm text-soft">Registre seu humor na aba Hoje para ver o gráfico.</p>
          )}
          <div className="flex h-28 items-end gap-[3px]" role="img" aria-label="Humor nos últimos 30 dias">
            {moods.map((m, i) => {
              const mood = m ? moodById(m) : null;
              return (
                <span
                  key={days[i]}
                  title={`${days[i].split("-").reverse().join("/")}: ${mood?.label || "sem registro"}`}
                  className="flex-1 rounded-sm transition-all duration-500"
                  style={{
                    height: mood ? `${(MOOD_SCORE[m] / 5) * 100}%` : "6px",
                    backgroundColor: mood ? mood.color : "var(--hover)",
                  }}
                />
              );
            })}
          </div>
          <div className="mt-2 flex justify-between text-[10px] text-soft/70">
            <span>30 dias atrás</span>
            <span>hoje</span>
          </div>
        </Card>

        <Card icon={TrendingUp} title="Constância" subtitle="O quanto você aparece">
          {consistency.length === 0 ? (
            <EmptyState icon={CircleCheck} title="Nenhum hábito ainda" text="Adicione hábitos para acompanhar sua constância ao longo do tempo." />
          ) : (
            <ul className="space-y-4">
              {consistency.map(({ h, done, pct }) => (
                <li key={h.id}>
                  <div className="mb-1.5 flex items-center justify-between gap-3 text-sm">
                    <span className="truncate text-ink">{h.name}</span>
                    <span className="shrink-0 text-xs text-soft">{done} dias · {pct}%</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-field">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${pct >= 100 ? "bg-sage" : "bg-accent"}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}
