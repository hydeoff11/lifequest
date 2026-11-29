import { CloudRain, Frown, Meh, Smile, Sun } from "lucide-react";

// ids estáveis (dados salvos usam esses ids); labels visíveis em pt-BR
// ordem: do mais difícil ao melhor, como no seletor
export const MOODS = [
  { id: "dificil", label: "Difícil", Icon: CloudRain, color: "#B5593F" },
  { id: "baixo", label: "Pra baixo", Icon: Frown, color: "#6E4230" },
  { id: "neutro", label: "Ok", Icon: Meh, color: "#9C8466" },
  { id: "bem", label: "Bem", Icon: Smile, color: "#8E9E80" },
  { id: "radiante", label: "Ótimo", Icon: Sun, color: "#AEC09F" },
];

export const MOOD_SCORE = { dificil: 1, baixo: 2, neutro: 3, bem: 4, radiante: 5 };

export function moodById(id) {
  return MOODS.find((m) => m.id === id) || null;
}

export function moodByScore(score) {
  if (score === null || score === undefined) return null;
  return MOODS[Math.min(4, Math.max(0, Math.round(score) - 1))];
}
