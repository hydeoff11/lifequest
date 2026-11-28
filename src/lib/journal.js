export const WEEKDAY_SHORT = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"];

export function toISO(date = new Date()) {
  const d = new Date(date);
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${month}-${day}`;
}

export function fromISO(iso) {
  return new Date(`${iso}T12:00:00`);
}

export function shiftISO(iso, days) {
  const d = fromISO(iso);
  d.setDate(d.getDate() + days);
  return toISO(d);
}

// Segunda a domingo da semana que contém o dia informado.
export function weekOf(iso) {
  const dow = (fromISO(iso).getDay() + 6) % 7;
  const monday = shiftISO(iso, -dow);
  const today = toISO();
  return Array.from({ length: 7 }, (_, i) => {
    const day = shiftISO(monday, i);
    return {
      iso: day,
      label: WEEKDAY_SHORT[fromISO(day).getDay()],
      isToday: day === today,
      isFuture: day > today,
    };
  });
}

export function formatLong(iso) {
  const text = fromISO(iso).toLocaleDateString("pt-BR", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export function formatShort(iso) {
  return fromISO(iso).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" });
}

export function dueLabel(iso, today = toISO()) {
  if (!iso) return "sem data";
  if (iso === today) return "hoje";
  if (iso === shiftISO(today, 1)) return "amanhã";
  const diff = Math.round((fromISO(iso) - fromISO(today)) / 86400000);
  if (diff < 0) return `${Math.abs(diff)}d atrás`;
  return `em ${diff} dias`;
}

// Dias seguidos com registro, contando a partir de hoje (ou de ontem, se hoje ainda não conta).
export function currentStreak(dateSet, today = toISO()) {
  let cursor = dateSet.has(today) ? today : shiftISO(today, -1);
  let count = 0;
  while (dateSet.has(cursor)) {
    count += 1;
    cursor = shiftISO(cursor, -1);
  }
  return count;
}
