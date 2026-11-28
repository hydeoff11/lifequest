import { createContext, useContext, useEffect, useMemo, useState } from "react";

const STORAGE_KEY = "lifequest:v1";

const EMPTY = {
  habits: [],        // { id, name, active, order, goal } — goal = dias/semana
  checks: {},        // "habitId|YYYY-MM-DD" -> true
  entries: [],       // { id, date, mood, did, note }
  plans: [],         // { id, title, due, done, note, priority, progress }
  goals: [],         // { id, title, period: "dia"|"mes", target: "YYYY-MM-DD"|"YYYY-MM", done }
};

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY;
    const data = { ...EMPTY, ...JSON.parse(raw) };
    // migra dados antigos: garante campos novos
    data.habits = data.habits.map((h) => ({ goal: 7, ...h }));
    data.plans = data.plans.map((p) => ({ priority: "media", progress: 0, ...p }));
    data.goals = data.goals || [];
    return data;
  } catch {
    return EMPTY;
  }
}

const StoreContext = createContext(null);

export function StoreProvider({ children }) {
  const [state, setState] = useState(load);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  const api = useMemo(() => ({
    state,

    addHabit(name, goal = 7) {
      setState((s) => ({
        ...s,
        habits: [
          ...s.habits,
          {
            id: crypto.randomUUID(),
            name: name.trim(),
            active: true,
            order: s.habits.length,
            goal: Math.min(7, Math.max(1, Number(goal) || 7)),
          },
        ],
      }));
    },

    setHabitGoal(id, goal) {
      setState((s) => ({
        ...s,
        habits: s.habits.map((h) =>
          h.id === id ? { ...h, goal: Math.min(7, Math.max(1, Number(goal) || 1)) } : h
        ),
      }));
    },

    toggleHabitActive(id) {
      setState((s) => ({
        ...s,
        habits: s.habits.map((h) => (h.id === id ? { ...h, active: !h.active } : h)),
      }));
    },

    removeHabit(id) {
      setState((s) => ({
        ...s,
        habits: s.habits.filter((h) => h.id !== id),
        checks: Object.fromEntries(
          Object.entries(s.checks).filter(([k]) => !k.startsWith(`${id}|`))
        ),
      }));
    },

    toggleCheck(habitId, date) {
      setState((s) => {
        const key = `${habitId}|${date}`;
        const checks = { ...s.checks };
        if (checks[key]) delete checks[key];
        else checks[key] = true;
        return { ...s, checks };
      });
    },

    isChecked(habitId, date) {
      return !!state.checks[`${habitId}|${date}`];
    },

    upsertEntry(date, patch) {
      setState((s) => {
        const idx = s.entries.findIndex((e) => e.date === date);
        const entry = {
          id: idx >= 0 ? s.entries[idx].id : crypto.randomUUID(),
          date,
          mood: patch.mood !== undefined ? patch.mood : idx >= 0 ? s.entries[idx].mood : null,
          did: patch.did ?? (idx >= 0 ? s.entries[idx].did : ""),
          note: patch.note ?? (idx >= 0 ? s.entries[idx].note : ""),
        };
        const entries = idx >= 0
          ? s.entries.map((e, i) => (i === idx ? entry : e))
          : [...s.entries, entry];
        return { ...s, entries };
      });
    },

    entryFor(date) {
      return state.entries.find((e) => e.date === date) || null;
    },

    addPlan(title, due, note = "", priority = "media") {
      setState((s) => ({
        ...s,
        plans: [
          ...s.plans,
          {
            id: crypto.randomUUID(),
            title: title.trim(),
            due: due || null,
            done: false,
            note,
            priority: ["baixa", "media", "alta"].includes(priority) ? priority : "media",
            progress: 0,
          },
        ],
      }));
    },

    setPlanPriority(id, priority) {
      setState((s) => ({
        ...s,
        plans: s.plans.map((p) =>
          p.id === id && ["baixa", "media", "alta"].includes(priority)
            ? { ...p, priority }
            : p
        ),
      }));
    },

    setPlanProgress(id, progress) {
      setState((s) => ({
        ...s,
        plans: s.plans.map((p) =>
          p.id === id ? { ...p, progress: Math.min(100, Math.max(0, Number(progress) || 0)) } : p
        ),
      }));
    },

    togglePlan(id) {
      setState((s) => ({
        ...s,
        plans: s.plans.map((p) =>
          p.id === id ? { ...p, done: !p.done, progress: !p.done ? 100 : p.progress } : p
        ),
      }));
    },

    removePlan(id) {
      setState((s) => ({ ...s, plans: s.plans.filter((p) => p.id !== id) }));
    },

    addGoal(title, period, target) {
      setState((s) => ({
        ...s,
        goals: [
          ...s.goals,
          { id: crypto.randomUUID(), title: title.trim(), period, target, done: false },
        ],
      }));
    },

    toggleGoal(id) {
      setState((s) => ({
        ...s,
        goals: s.goals.map((g) => (g.id === id ? { ...g, done: !g.done } : g)),
      }));
    },

    removeGoal(id) {
      setState((s) => ({ ...s, goals: s.goals.filter((g) => g.id !== id) }));
    },
  }), [state]);

  return <StoreContext.Provider value={api}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore fora do StoreProvider");
  return ctx;
}
