// Sleep helpers: cálculo de horas dormidas, médias e avaliações

/**
 * Calcula horas dormidas entre sleepStart (HH:MM) e sleepEnd (HH:MM).
 * Assume que sleepEnd pode ser do dia seguinte (madrugada).
 * Retorna horas com 1 casa decimal, ou null se dados inválidos.
 */
export function sleepHours(sleepStart, sleepEnd) {
  if (!sleepStart || !sleepEnd) return null;
  const [sh, sm] = sleepStart.split(":").map(Number);
  const [eh, em] = sleepEnd.split(":").map(Number);
  if ([sh, sm, eh, em].some((n) => Number.isNaN(n))) return null;

  let startMin = sh * 60 + sm;
  let endMin = eh * 60 + em;

  // Se endMin <= startMin, assumimos que acordou no dia seguinte
  if (endMin <= startMin) endMin += 24 * 60;

  const hours = (endMin - startMin) / 60;
  // Sanity check: sono realista entre 0 e 16h
  if (hours <= 0 || hours > 16) return null;
  return Math.round(hours * 10) / 10;
}

/**
 * Avalia a qualidade do sono baseado em horas + nota manual + horário de dormir.
 * Dormir depois das 23h piora a nota; depois da 1h piora mais.
 * Retorna { label, color, score } — score 1-5.
 */
export function sleepRating(hours, quality, sleepStart = null) {
  // Se tem nota manual (1-5), usa ela como base
  const q = quality ? Number(quality) : null;
  let score;

  if (q !== null && q >= 1 && q <= 5) {
    score = q;
  } else if (hours !== null) {
    if (hours >= 8) score = 5;
    else if (hours >= 7) score = 4;
    else if (hours >= 6) score = 3;
    else if (hours >= 5) score = 2;
    else score = 1;
  } else {
    return null;
  }

  // Penalidade por dormir tarde (só se não tem nota manual — a nota do usuário manda)
  if (q === null && sleepStart) {
    const [h] = sleepStart.split(":").map(Number);
    if (!Number.isNaN(h)) {
      if (h >= 23) score = Math.max(1, score - 1);        // depois das 23h
      else if (h >= 1 && h < 5) score = Math.max(1, score - 2); // madrugada (1h–5h)
    }
  }

  const labels = {
    1: { label: "Péssimo", color: "#E5484D" },
    2: { label: "Ruim", color: "#E8930C" },
    3: { label: "Regular", color: "#C9A227" },
    4: { label: "Bom", color: "#8FA67E" },
    5: { label: "Ótimo", color: "#4C9A6E" },
  };
  return { score, ...labels[score] };
}

/**
 * Agrega stats de sono de uma lista de entries.
 * Retorna { avgHours, avgScore, nights, badNights, bestNight, worstNight }
 */
export function sleepStats(entries) {
  const withSleep = entries.filter((e) => e.sleepStart && e.sleepEnd);
  const hours = withSleep.map((e) => sleepHours(e.sleepStart, e.sleepEnd)).filter((h) => h !== null);
  const ratings = withSleep
    .map((e) => ({ e, h: sleepHours(e.sleepStart, e.sleepEnd), r: sleepRating(sleepHours(e.sleepStart, e.sleepEnd), e.sleepQuality, e.sleepStart) }))
    .filter((x) => x.h !== null);

  if (!ratings.length) {
    return { avgHours: null, avgScore: null, nights: 0, badNights: 0, bestNight: null, worstNight: null };
  }

  const avgHours = Math.round((hours.reduce((a, b) => a + b, 0) / hours.length) * 10) / 10;
  const avgScore = Math.round((ratings.reduce((a, x) => a + x.r.score, 0) / ratings.length) * 10) / 10;
  const badNights = ratings.filter((x) => x.h < 6).length;
  const best = ratings.reduce((a, b) => (b.h > a.h ? b : a));
  const worst = ratings.reduce((a, b) => (b.h < a.h ? b : a));

  return {
    avgHours,
    avgScore,
    nights: ratings.length,
    badNights,
    bestNight: { date: best.e.date, hours: best.h, rating: best.r },
    worstNight: { date: worst.e.date, hours: worst.h, rating: worst.r },
  };
}

/**
 * Correlação simples entre sono e humor (média de humor nos dias com sono registrado).
 * Retorna { withSleep: [...], withoutSleep: [...] } médias de MOOD_SCORE.
 */
export function sleepMoodCorrelation(entries, moodScore) {
  const withSleep = [];
  const withoutSleep = [];
  for (const e of entries) {
    if (!e.mood) continue;
    const score = moodScore[e.mood];
    if (!score) continue;
    if (e.sleepStart && e.sleepEnd) withSleep.push(score);
    else withoutSleep.push(score);
  }
  const avg = (arr) => arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : null;
  return {
    withSleepAvg: avg(withSleep),
    withoutSleepAvg: avg(withoutSleep),
    withSleepCount: withSleep.length,
    withoutSleepCount: withoutSleep.length,
  };
}
