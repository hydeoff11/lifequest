import { createContext, useContext, useEffect, useMemo, useRef, useState } from "react";
import { isSupabaseEnabled, supabase } from "./supabase";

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

function loadLocal() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY;
    const data = { ...EMPTY, ...JSON.parse(raw) };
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

// ---- Supabase sync helpers ----

async function fetchRemote(uid) {
  const [habits, checks, entries, plans, goals] = await Promise.all([
    supabase.from("habits").select("*").eq("user_id", uid),
    supabase.from("habit_checks").select("*").eq("user_id", uid),
    supabase.from("entries").select("*").eq("user_id", uid),
    supabase.from("plans").select("*").eq("user_id", uid),
    supabase.from("goals").select("*").eq("user_id", uid),
  ]);
  for (const r of [habits, checks, entries, plans, goals]) {
    if (r.error) throw r.error;
  }
  const checkMap = {};
  for (const c of checks.data) checkMap[`${c.habit_id}|${c.date}`] = true;
  return {
    habits: habits.data.map((h) => ({
      id: h.id, name: h.name, active: h.active, order: h.order, goal: h.goal, category: h.category,
    })),
    checks: checkMap,
    entries: entries.data.map((e) => ({
      id: e.id, date: e.date, mood: e.mood, did: e.did, note: e.note,
      sleepStart: e.sleep_start || null, sleepEnd: e.sleep_end || null, sleepQuality: e.sleep_quality || null,
    })),
    plans: plans.data.map((p) => ({
      id: p.id, title: p.title, due: p.due, done: p.done, note: p.note,
      priority: p.priority, progress: p.progress, subtasks: p.subtasks || [], goalId: p.goal_id,
    })),
    goals: goals.data.map((g) => ({
      id: g.id, title: g.title, period: g.period, target: g.target, done: g.done,
      targetValue: g.target_value, unit: g.unit, deadline: g.deadline, currentValue: g.current_value,
    })),
  };
}

async function syncRemote(uid, s) {
  // Estratégia delete+insert por usuário: simples e consistente para o volume do app.
  const jobs = [
    ["habits", s.habits.map((h) => ({ id: h.id, user_id: uid, name: h.name, active: h.active, order: h.order, goal: h.goal, category: h.category }))],
    ["habit_checks", Object.keys(s.checks).map((k) => {
      const [habit_id, date] = k.split("|");
      return { habit_id, date, user_id: uid };
    })],
    ["entries", s.entries.map((e) => ({
      id: e.id, user_id: uid, date: e.date, mood: e.mood, did: e.did, note: e.note,
      sleep_start: e.sleepStart || null, sleep_end: e.sleepEnd || null, sleep_quality: e.sleepQuality || null,
    }))],
    ["plans", s.plans.map((p) => ({
      id: p.id, user_id: uid, title: p.title, due: p.due, done: p.done, note: p.note,
      priority: p.priority, progress: p.progress, subtasks: p.subtasks, goal_id: p.goalId,
    }))],
    ["goals", s.goals.map((g) => ({
      id: g.id, user_id: uid, title: g.title, period: g.period, target: g.target, done: g.done,
      target_value: g.targetValue, unit: g.unit, deadline: g.deadline, current_value: g.currentValue,
    }))],
  ];
  for (const [table, rows] of jobs) {
    const del = await supabase.from(table).delete().eq("user_id", uid);
    if (del.error) throw del.error;
    if (rows.length) {
      const ins = await supabase.from(table).insert(rows);
      if (ins.error) throw ins.error;
    }
  }
}

const StoreContext = createContext(null);

export function StoreProvider({ children }) {
  const [user, setUser] = useState(null);
  const [authReady, setAuthReady] = useState(!isSupabaseEnabled);
  const [state, setState] = useState(loadLocal);
  const userRef = useRef(user);
  const pushTimer = useRef(null);
  const hydrated = useRef(false);
  const remoteRef = useRef(null); // JSON do último estado remoto conhecido
  const syncingRef = useRef(false); // true enquanto este dispositivo está salvando

  userRef.current = user;

  // Aplica estado remoto: cache local + estado + marca de versão
  const applyRemote = (remote) => {
    remoteRef.current = JSON.stringify(remote);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(remote));
    setState(remote);
  };

  // Auth: sessão + listener
  useEffect(() => {
    if (!isSupabaseEnabled) return;
    supabase.auth.getSession().then(({ data }) => {
      setUser(data.session?.user ?? null);
      setAuthReady(true);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => {
      setUser(session?.user ?? null);
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  // Quando o usuário muda: carrega dados remotos (ou reseta se deslogou)
  useEffect(() => {
    if (!isSupabaseEnabled || !authReady) return;
    hydrated.current = false;
    if (!user) {
      setState(loadLocal());
      return;
    }
    let cancelled = false;
    fetchRemote(user.id)
      .then((remote) => {
        if (cancelled) return;
        const remoteEmpty =
          !remote.habits.length && !remote.entries.length && !remote.plans.length && !remote.goals.length && !Object.keys(remote.checks).length;
        const local = loadLocal();
        const localHasData =
          local.habits.length || local.entries.length || local.plans.length || local.goals.length || Object.keys(local.checks).length;
        // primeira vez no Supabase: importa o que estava local
        remoteRef.current = JSON.stringify(remote);
        const next = remoteEmpty && localHasData ? local : remote;
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        setState(next);
        hydrated.current = true;
        if (remoteEmpty && localHasData) schedulePush(next);
      })
      .catch((err) => {
        console.error("[lifequest] fetchRemote falhou:", err);
        if (!cancelled) setState(loadLocal());
        hydrated.current = true;
      });
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id, authReady]);

  // Sync quase-realtime: ao voltar pra aba/janela, puxa os dados do Supabase
  useEffect(() => {
    if (!isSupabaseEnabled) return;
    const pull = () => {
      if (!userRef.current || !hydrated.current || syncingRef.current) return;
      if (document.visibilityState !== "visible") return;
      fetchRemote(userRef.current.id)
        .then(applyRemote)
        .catch(() => {});
    };
    document.addEventListener("visibilitychange", pull);
    window.addEventListener("focus", pull);
    return () => {
      document.removeEventListener("visibilitychange", pull);
      window.removeEventListener("focus", pull);
    };
  }, []);

  // Realtime: qualquer mudança no banco puxa os dados na hora (debounce 600ms)
  useEffect(() => {
    if (!isSupabaseEnabled || !user?.id) return;
    let timer = null;
    const pull = () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        if (!userRef.current || !hydrated.current || syncingRef.current) return;
        fetchRemote(userRef.current.id)
          .then(applyRemote)
          .catch(() => {});
      }, 600);
    };
    const channel = supabase
      .channel("lifequest-sync")
      .on("postgres_changes", { event: "*", schema: "public", table: "habits" }, pull)
      .on("postgres_changes", { event: "*", schema: "public", table: "habit_checks" }, pull)
      .on("postgres_changes", { event: "*", schema: "public", table: "entries" }, pull)
      .on("postgres_changes", { event: "*", schema: "public", table: "plans" }, pull)
      .on("postgres_changes", { event: "*", schema: "public", table: "goals" }, pull)
      .subscribe();
    return () => {
      clearTimeout(timer);
      supabase.removeChannel(channel);
    };
  }, [user?.id]);

  // Persiste local sempre; agenda push pro Supabase quando logado
  const schedulePush = (s) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(s));
    if (!isSupabaseEnabled || !userRef.current || !hydrated.current) return;
    clearTimeout(pushTimer.current);
    pushTimer.current = setTimeout(async () => {
      const uid = userRef.current.id;
      try {
        // Se outro dispositivo escreveu desde nosso último pull, adota o remoto
        // em vez de sobrescrever com estado velho (evita "ressuscitar" dados).
        const remote = await fetchRemote(uid);
        if (JSON.stringify(remote) !== remoteRef.current) {
          applyRemote(remote);
          console.info("[lifequest] sync: mudança externa detectada, remoto adotado");
          return;
        }
        syncingRef.current = true;
        try {
          await syncRemote(uid, s);
          remoteRef.current = JSON.stringify(await fetchRemote(uid));
        } finally {
          syncingRef.current = false;
        }
      } catch (err) {
        console.error("[lifequest] syncRemote falhou:", err);
        syncingRef.current = false;
      }
    }, 800);
  };

  const update = (fn) => {
    setState((s) => {
      const next = fn(s);
      schedulePush(next);
      return next;
    });
  };

  const api = useMemo(() => ({
    state,
    user,
    authReady,
    supabaseEnabled: isSupabaseEnabled,
    isRemote: isSupabaseEnabled && !!user,

    async login(email, password) {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
    },

    async signup(email, password) {
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: { emailRedirectTo: window.location.origin },
      });
      if (error) throw error;
    },

    async logout() {
      await supabase.auth.signOut();
    },

    addHabit(name, goal = 7, category = "outro") {
      update((s) => ({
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
      update((s) => ({
        ...s,
        habits: s.habits.map((h) =>
          h.id === id ? { ...h, goal: Math.min(7, Math.max(1, Number(goal) || 1)) } : h
        ),
      }));
    },

    setHabitCategory(id, category) {
      update((s) => ({
        ...s,
        habits: s.habits.map((h) =>
          h.id === id && HABIT_CATEGORIES.some((c) => c.id === category) ? { ...h, category } : h
        ),
      }));
    },

    toggleHabitActive(id) {
      update((s) => ({
        ...s,
        habits: s.habits.map((h) => (h.id === id ? { ...h, active: !h.active } : h)),
      }));
    },

    removeHabit(id) {
      update((s) => ({
        ...s,
        habits: s.habits.filter((h) => h.id !== id),
        checks: Object.fromEntries(
          Object.entries(s.checks).filter(([k]) => !k.startsWith(`${id}|`))
        ),
      }));
    },

    toggleCheck(habitId, date) {
      update((s) => {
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
      update((s) => {
        const idx = s.entries.findIndex((e) => e.date === date);
        const prev = idx >= 0 ? s.entries[idx] : {};
        const entry = {
          id: prev.id || crypto.randomUUID(),
          date,
          mood: patch.mood !== undefined ? patch.mood : prev.mood ?? null,
          did: patch.did ?? prev.did ?? "",
          note: patch.note ?? prev.note ?? "",
          sleepStart: patch.sleepStart !== undefined ? patch.sleepStart : prev.sleepStart ?? null,
          sleepEnd: patch.sleepEnd !== undefined ? patch.sleepEnd : prev.sleepEnd ?? null,
          sleepQuality: patch.sleepQuality !== undefined ? patch.sleepQuality : prev.sleepQuality ?? null,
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
      update((s) => ({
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
      update((s) => ({
        ...s,
        plans: s.plans.map((p) =>
          p.id === id && ["baixa", "media", "alta"].includes(priority)
            ? { ...p, priority }
            : p
        ),
      }));
    },

    setPlanProgress(id, progress) {
      update((s) => ({
        ...s,
        plans: s.plans.map((p) =>
          p.id === id ? { ...p, progress: Math.min(100, Math.max(0, Number(progress) || 0)) } : p
        ),
      }));
    },

    setPlanGoal(id, goalId) {
      update((s) => ({
        ...s,
        plans: s.plans.map((p) => (p.id === id ? { ...p, goalId: goalId || null } : p)),
      }));
    },

    addSubtask(planId, title) {
      update((s) => ({
        ...s,
        plans: s.plans.map((p) =>
          p.id === planId && title.trim()
            ? { ...p, subtasks: [...p.subtasks, { id: crypto.randomUUID(), title: title.trim(), done: false }] }
            : p
        ),
      }));
    },

    toggleSubtask(planId, subId) {
      update((s) => ({
        ...s,
        plans: s.plans.map((p) =>
          p.id === planId
            ? { ...p, subtasks: p.subtasks.map((st) => (st.id === subId ? { ...st, done: !st.done } : st)) }
            : p
        ),
      }));
    },

    removeSubtask(planId, subId) {
      update((s) => ({
        ...s,
        plans: s.plans.map((p) =>
          p.id === planId ? { ...p, subtasks: p.subtasks.filter((st) => st.id !== subId) } : p
        ),
      }));
    },

    togglePlan(id) {
      update((s) => ({
        ...s,
        plans: s.plans.map((p) =>
          p.id === id ? { ...p, done: !p.done, progress: !p.done ? 100 : p.progress } : p
        ),
      }));
    },

    removePlan(id) {
      update((s) => ({ ...s, plans: s.plans.filter((p) => p.id !== id) }));
    },

    addGoal(title, period, target, extra = {}) {
      update((s) => ({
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
      update((s) => ({
        ...s,
        goals: s.goals.map((g) => (g.id === id ? { ...g, done: !g.done } : g)),
      }));
    },

    removeGoal(id) {
      update((s) => ({ ...s, goals: s.goals.filter((g) => g.id !== id) }));
    },

    setGoalProgress(id, currentValue) {
      update((s) => ({
        ...s,
        goals: s.goals.map((g) =>
          g.id === id ? { ...g, currentValue: Math.max(0, Number(currentValue) || 0) } : g
        ),
      }));
    },
  }), [state, user, authReady]);

  return <StoreContext.Provider value={api}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore fora do StoreProvider");
  return ctx;
}
