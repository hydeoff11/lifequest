import { createContext, useContext, useEffect, useMemo, useState } from "react";

const STORAGE_KEY = "lifequest:v1";

export const HABIT_CATEGORIES = [
  { id: "saude", label: "Saúde" },
  { id: "leitura", label: "Leitura" },
  { id: "estudos", label: "Estudos" },
  { id: "trabalho", label: "Trabalho" },
  { id: "casa", label: "Casa" },
  { id: "lazer", label: "Lazer" },
  { id: "financeiro", label: "Financeiro" },
  { id: "outro", label: "Outro" },
];

const EMPTY = {
  habits: [],        // { id, name, active, order, goal, category }
  checks: {},        // "habitId|YYYY-MM-DD" -> true
  entries: [],       // { id, date, mood, did, note }
  plans: [],         // { id, title, due, done, note, priority, progress, subtasks, goalId }
  goals: [],         // { id, title, period, target, done, targetValue, unit, deadline, currentValue }
};

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY;
    const data = { ...EMPTY, ...JSON.parse(raw) };
    // migra dados antigos: garante campos novos
    data.habits = data.habits.map((h) => ({ goal: 7, category: "outro", ...h }));
    data.plans = data.plans.map((p) => ({
      priority: "media", progress: 0, subtasks: [], goalId: null, ...p,
    }));
    data.goals = (data.goals || []).map((g) => ({
      targetValue: null, unit: "", deadline: null, currentValue: 0, ...g,
    }));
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

    addHabit(name, goal = 7, category = "outro") {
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
            category: HABIT_CATEGORIES.some((c) => c.id === category) ? category : "outro",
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

    setHabitCategory(id, category) {
      setState((s) => ({
        ...s,
        habits: s.habits.map((h) =>
          h.id === id && HABIT_CATEGORIES.some((c) => c.id === category) ? { ...h, category } : h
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
            subtasks: [],
            goalId: null,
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

    setPlanGoal(id, goalId) {
      setState((s) => ({
        ...s,
        plans: s.plans.map((p) =>
          p.id === id ? { ...p, goalId: goalId || null } : p
        ),
      }));
    },

    addSubtask(planId, title) {
      setState((s) => ({
        ...s,
        plans: s.plans.map((p) =>
          p.id === planId && title.trim()
            ? { ...p, subtasks: [...p.subtasks, { id: crypto.randomUUID(), title: title.trim(), done: false }] }
            : p
        ),
      }));
    },

    toggleSubtask(planId, subId) {
      setState((s) => ({
        ...s,
        plans: s.plans.map((p) =>
          p.id === planId
            ? {
                ...p,
                subtasks: p.subtasks.map((st) =>
                  st.id === subId ? { ...st, done: !st.done } : st
                ),
              }
            : p
        ),
      }));
    },

    removeSubtask(planId, subId) {
      setState((s) => ({
        ...s,
        plans: s.plans.map((p) =>
          p.id === planId
            ? { ...p, subtasks: p.subtasks.filter((st) => st.id !== subId) }
            : p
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

    addGoal(title, period, target, extra = {}) {
      setState((s) => ({
        ...s,
        goals: [
          ...s.goals,
          {
            id: crypto.randomUUID(),
            title: title.trim(),
            period,
            target,
            done: false,
            targetValue: extra.targetValue ? Number(extra.targetValue) : null,
            unit: extra.unit || "",
            deadline: extra.deadline || null,
            currentValue: Number(extra.currentValue) || 0,
          },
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

    setGoalProgress(id, currentValue) {
      setState((s) => ({
        ...s,
        goals: s.goals.map((g) =>
          g.id === id ? { ...g, currentValue: Math.max(0, Number(currentValue) || 0) } : g
        ),
      }));
    },
  }), [state]);

  return <StoreContext.Provider value={api}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore fora do StoreProvider");
  return ctx;
}
