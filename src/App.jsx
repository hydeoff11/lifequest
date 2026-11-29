import { useEffect, useState } from "react";
import { BarChart3, BookOpen, CalendarDays, Flag, ListChecks, LogOut, Moon, Sun, Target } from "lucide-react";
import Auth from "./components/Auth";
import { StoreProvider, useStore } from "./lib/store";
import Today from "./pages/Today";
import Habits from "./pages/Habits";
import Diary from "./pages/Diary";
import Plans from "./pages/Plans";
import Goals from "./pages/Goals";
import Summary from "./pages/Summary";

const TABS = [
  { id: "hoje", label: "Hoje", icon: CalendarDays, component: Today },
  { id: "habitos", label: "Hábitos", icon: ListChecks, component: Habits },
  { id: "diario", label: "Diário", icon: BookOpen, component: Diary },
  { id: "planos", label: "Planos", icon: Target, component: Plans },
  { id: "objetivos", label: "Objetivos", icon: Flag, component: Goals },
  { id: "resumo", label: "Resumo", icon: BarChart3, component: Summary },
];

const THEME_KEY = "lifequest:theme";

function useTheme() {
  const [dark, setDark] = useState(() => {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved) return saved === "dark";
    return window.matchMedia("(prefers-color-scheme: dark)").matches;
  });

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    localStorage.setItem(THEME_KEY, dark ? "dark" : "light");
  }, [dark]);

  return [dark, () => setDark((d) => !d)];
}

function Shell() {
  const [tab, setTab] = useState("hoje");
  const [dark, toggleTheme] = useTheme();
  const { user, authReady, supabaseEnabled, logout } = useStore();
  const Page = TABS.find((t) => t.id === tab).component;

  // Com Supabase configurado: exige login. Sem: modo local livre.
  if (!authReady) {
    return <div className="flex min-h-screen items-center justify-center bg-app text-soft">Carregando...</div>;
  }
  if (supabaseEnabled && !user) {
    return <Auth />;
  }

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-2xl flex-col px-4 pb-24">
      <header className="flex items-center justify-between py-5">
        <h1 className="text-xl font-bold tracking-tight text-ink">LifeQuest</h1>
        <div className="flex items-center gap-2">
          {user && (
            <button
              onClick={logout}
              title={user.email}
              className="rounded-full border border-line bg-card p-2 text-soft transition hover:text-ink"
            >
              <LogOut size={15} />
            </button>
          )}
          <button
            onClick={toggleTheme}
            title={dark ? "Tema claro" : "Tema escuro"}
            className="rounded-full border border-line bg-card p-2 text-soft transition hover:text-ink"
          >
            {dark ? <Sun size={15} /> : <Moon size={15} />}
          </button>
          <nav className="flex gap-1 overflow-x-auto rounded-full border border-line bg-card p-1">
            {TABS.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setTab(id)}
                className={`flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-sm transition ${
                  tab === id ? "bg-ink text-app" : "text-soft hover:bg-hover hover:text-ink"
                }`}
              >
                <Icon size={14} />
                <span className="hidden sm:inline">{label}</span>
              </button>
            ))}
          </nav>
        </div>
      </header>
      <main className="flex-1">
        <Page />
      </main>
    </div>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <Shell />
    </StoreProvider>
  );
}
