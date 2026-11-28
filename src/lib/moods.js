import { CloudRain, Frown, Meh, Smile, Sun } from "lucide-react";

// ids estáveis (dados salvos usam esses ids); labels visíveis em pt-BR
export const MOODS = [
  { id: "radiante", label: "Radiante", Icon: Sun, dot: "bg-yellow-400" },
  { id: "bem", label: "Bem", Icon: Smile, dot: "bg-green-500" },
  { id: "neutro", label: "Neutro", Icon: Meh, dot: "bg-stone-400" },
  { id: "baixo", label: "Pra baixo", Icon: Frown, dot: "bg-blue-500" },
  { id: "dificil", label: "Muito ruim", Icon: CloudRain, dot: "bg-red-500" },
];

export const MOOD_SCORE = { dificil: 1, baixo: 2, neutro: 3, bem: 4, radiante: 5 };

export function moodById(id) {
  return MOODS.find((m) => m.id === id) || null;
}
