import { shiftISO, toISO, weekOf } from "./journal";

const RULES = [
  {
    match: /(dorm|sono|sonho|noite|cansa|madrug|descans|acord)/i,
    tips: [
      "Defina um horário fixo para começar a rotina da noite (ex: 21h) — o sono melhora quando o ritual é consistente.",
      "Pare de comer ~2h antes de dormir; digestão pesada atrapalha o sono profundo.",
      "Evite telas 1h antes de dormir ou use modo escuro/âmbar — a luz azul atrasa a melatonina.",
      "Crie um 'gatilho' para dormir: escovar os dentes + ajustar o quarto sempre na mesma ordem.",
      "Acorde no mesmo horário mesmo no fim de semana — regularidade vale mais que horas extras no sábado.",
    ],
  },
  {
    match: /(dinheir|grana|junt|poup|econom|r\$|real|invest|meta financ)/i,
    tips: [
      "Automatize: programe uma transferência fixa para a poupança logo no dia do salário — pagar a si mesmo primeiro.",
      "Regra dos 50/30/20: 50% essencial, 30% lifestyle, 20% para seus objetivos.",
      "Revise gastos do mês e corte primeiro assinaturas e gastos pequenos repetidos — somam muito no ano.",
      "Defina um 'gasto proibido' da semana (ex: delivery, compras por impulso) e substitua por alternativa planejada.",
      "Separe visualmente: uma conta só para objetivos, que você não toca no dia a dia.",
    ],
  },
  {
    match: /(exerc|trein|academia|corr|muscula|fitness|ginastica|caminh)/i,
    tips: [
      "Comece pequeno e consistente: 3x20min valem mais que 1x2h que você abandona.",
      "Amarre o treino a um hábito existente (ex: treino logo após o café).",
      "Tenha um 'plano B' de 10 minutos para dias ruins — manter a sequência importa mais que a intensidade.",
      "Registre cada treino feito; ver a sequência crescer motiva mais que a balança.",
      "Prepare roupa e mochila na noite anterior — remover atrito aumenta muito a aderência.",
    ],
  },
  {
    match: /(leitur|livro|ler\b)/i,
    tips: [
      "20 minutos por dia = ~12 livros por ano. Consistência pequena vence maratonas.",
      "Deixe o livro sempre à mão (mochila, mesa, banheiro) — o atrito de 'buscar' é o maior inimigo.",
      "Substitua 15 min de scroll por leitura — o celular é o maior 'ladro' de tempo de leitura.",
      "Anote 1 ideia por capítulo no diário — revisar depois fixa muito mais.",
    ],
  },
  {
    match: /(estud|curso|faculdade|prova|certific)/i,
    tips: [
      "Técnica Pomodoro: 25min foco + 5min pausa — sessões curtas vencem maratonas de estudo.",
      "Revise em intervalos (1 dia, 3 dias, 7 dias) em vez de estudar tudo de uma vez.",
      "Defina o que você vai estudar ANTES de sentar — 'estudar engenharia' é vago, 'capítulo 4, exercícios 1-10' é executável.",
      "Estude no mesmo horário todos os dias para virar rotina automática.",
    ],
  },
  {
    match: /(aliment|comer|comida|dieta|saude|peso|enxug|hidrata)/i,
    tips: [
      "Comece por UMA mudança: ex. beber 2L de água por dia por 2 semanas antes de mexer em outra coisa.",
      "Planeje as refeições do dia seguinte à noite — decisão noturna cansa e falha mais.",
      "Coma proteína em toda refeição — aumenta saciedade e reduz beliscos.",
      "Registre o que comeu por 3 dias sem julgar — o padrão aparece rápido.",
    ],
  },
  {
    match: /(trabalh|produtiv|focar|concentr|projet|carreira|negocio)/i,
    tips: [
      "Faça a tarefa mais importante ANTES de checar mensagens — o dia vence quem ataca primeiro.",
      "Técnica 1-3-5: 1 grande tarefa, 3 médias, 5 pequenas por dia.",
      "Blocos de foco de 90min sem interrupção valem mais que 4h picadas.",
      "Revise a semana toda sexta: o que avançou, o que travou, o que muda na próxima.",
    ],
  },
  {
    match: /(familia|filho|filha|esposa|marido|namorad|amig|social|relacion)/i,
    tips: [
      "Qualidade > quantidade: uma conversa de 20min sem celular vale mais que um jantar distraído.",
      "Agende tempo com quem importa — relacionamentos não sobrevivem só de 'quando sobrar'.",
      "Pratique escuta ativa: repita o que ouviu antes de responder.",
      "Pequenos gestos constantes (mensagem, café) mantêm laços vivos.",
    ],
  },
];

const GENERIC = [
  "Divida o objetivo em passos de 15-30 minutos — o primeiro passo é o que destrava o resto.",
  "Defina um horário fixo na semana para trabalhar nisso, como um compromisso.",
  "Anote no diário 3x por semana o que avançou — evidência visual mantém a motivação.",
  "Peça feedback ou conte o objetivo para alguém — compromisso social aumenta a chance de cumprir.",
  "Revise toda semana: o que funcionou, o que atrapalhou, o que muda.",
];

// Dicas contextuais para um objetivo, combinando regras do título + dados do app.
export function tipsForGoal(goal, state, today = toISO()) {
  const tips = [];
  const text = `${goal.title} ${goal.unit || ""}`;

  for (const rule of RULES) {
    if (rule.match.test(text)) {
      tips.push(...rule.tips.slice(0, 3));
      break;
    }
  }

  // Dica numérica para metas com valor e prazo
  if (goal.targetValue && goal.targetValue > goal.currentValue && goal.deadline) {
    const weeksLeft = Math.max(1, Math.ceil((new Date(`${goal.deadline}T12:00:00`) - new Date(`${today}T12:00:00`)) / (7 * 86400000)));
    const remaining = goal.targetValue - goal.currentValue;
    const perWeek = remaining / weeksLeft;
    const fmt = (n) => (goal.unit === "R$" ? `R$ ${n.toFixed(0)}` : `${n.toFixed(1)} ${goal.unit}`);
    tips.push(`Faltam ~${weeksLeft} semanas: ritmo de ${fmt(perWeek)} por semana para chegar em ${goal.unit === "R$" ? "R$" : ""}${goal.targetValue}.`);
  } else if (goal.targetValue && goal.targetValue > goal.currentValue) {
    const remaining = goal.targetValue - goal.currentValue;
    tips.push(`Faltam ${remaining} ${goal.unit || "unidades"} — divida em parcelas semanais realistas.`);
  }

  // Conecta com dados reais do app
  const relatedHabits = state.habits.filter((h) =>
    h.active && goal.title.toLowerCase().split(/\s+/).some((w) => w.length > 3 && h.name.toLowerCase().includes(w))
  );
  if (relatedHabits.length) {
    const weekIsos = new Set(weekOf(today).map((d) => d.iso));
    const counts = relatedHabits.map((h) => ({
      name: h.name,
      done: Object.keys(state.checks).filter((k) => k.startsWith(`${h.id}|`) && weekIsos.has(k.split("|")[1])).length,
    }));
    tips.push(`Você já tem hábito(s) relacionado(s): ${counts.map((c) => `${c.name} (${c.done}x esta semana)`).join(", ")}.`);
  }

  const monthPlans = state.plans.filter((p) => !p.done && p.goalId === goal.id);
  if (monthPlans.length) {
    tips.push(`${monthPlans.length} plano(s) vinculado(s) a este objetivo — avance neles para progredir.`);
  }

  // Humor recente como contexto de energia
  const recentMoods = state.entries.filter((e) => e.mood && e.date >= shiftISO(today, -6));
  const lowCount = recentMoods.filter((e) => ["baixo", "dificil"].includes(e.mood)).length;
  if (lowCount >= 3) {
    tips.push("Sua semana teve vários dias difíceis — reduza a meta desta semana para algo menor e alcançável.");
  }

  if (!tips.length) tips.push(...GENERIC.slice(0, 3));
  return [...new Set(tips)].slice(0, 5);
}

// Resumo da semana corrente para o relatório.
export function weeklySummary(state, today = toISO()) {
  const days = weekOf(today);
  const dayIsos = new Set(days.map((d) => d.iso));
  const pastDays = days.filter((d) => !d.isFuture && !d.isToday);
  const allDays = [...pastDays.map((d) => d.iso), today];

  const entries = state.entries.filter((e) => dayIsos.has(e.date));
  const moodScores = entries.filter((e) => e.mood).map((e) => e.mood);
  const avgMood = moodScores.length
    ? moodScores.reduce((a, m) => a + ({ dificil: 1, baixo: 2, neutro: 3, bem: 4, radiante: 5 }[m] || 0), 0) / moodScores.length
    : null;

  const habitDone = state.habits
    .filter((h) => h.active)
    .reduce((acc, h) => {
      const done = allDays.filter((d) => state.checks[`${h.id}|${d}`]).length;
      acc.total += allDays.length;
      acc.done += done;
      return acc;
    }, { done: 0, total: 0 });

  const plansDone = state.plans.filter((p) => p.done).length;
  const plansActive = state.plans.filter((p) => !p.done).length;
  const goalsDone = state.goals.filter((g) => g.done).length;
  const entriesWithText = entries.filter((e) => e.did || e.note).length;

  return { avgMood, habitDone, plansDone, plansActive, goalsDone, entriesWithText, daysCount: allDays.length };
}
