import { createContext, useContext, useEffect, useMemo, useState } from "react";

const STORAGE_KEY = "lifequest:v1";

const EMPTY = {
  habits: [],        // { id, name, active, order }
  checks: {},        // "habitId|YYYY-MM-DD" -> true
  entries: [],       // { id, date, mood, did, note }
  plans: [],         // { id, title, due, done, note }
};

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY;
    return { ...EMPTY, ...JSON.parse(raw) };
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

    addHabit(name) {
      setState((s) => ({
        ...s,
        habits: [
          ...s.habits,
          { id: crypto.randomUUID(), name: name.trim(), active: true, order: s.habits.length },
        ],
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
          mood: patch.mood ?? (idx >= 0 ? s.entries[idx].mood : null),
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

    addPlan(title, due, note = "") {
      setState((s) => ({
        ...s,
        plans: [
          ...s.plans,
          { id: crypto.randomUUID(), title: title.trim(), due: due || null, done: false, note },
        ],
      }));
    },

    togglePlan(id) {
      setState((s) => ({
        ...s,
        plans: s.plans.map((p) => (p.id === id ? { ...p, done: !p.done } : p)),
      }));
    },

    removePlan(id) {
      setState((s) => ({ ...s, plans: s.plans.filter((p) => p.id !== id) }));
    },
  }), [state]);

  return <StoreContext.Provider value={api}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore fora do StoreProvider");
  return ctx;
}
