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
      <header className="flex items-center justify-between py-6">
        <h1 className="text-2xl font-semibold tracking-tight text-ink">LifeQuest</h1>
        <div className="flex items-center gap-3">
          {user && (
            <button
              onClick={logout}
              title={user.email}
              className="rounded-full border border-line bg-card p-2.5 text-soft transition-all hover:text-ink hover:border-soft"
            >
              <LogOut size={16} />
            </button>
          )}
          <button
            onClick={toggleTheme}
            title={dark ? "Tema claro" : "Tema escuro"}
            className="rounded-full border border-line bg-card p-2.5 text-soft transition-all hover:text-ink hover:border-soft"
          >
            {dark ? <Sun size={16} /> : <Moon size={16} />}
          </button>
          <nav className="flex gap-1.5 overflow-x-auto rounded-full border border-line bg-card p-1.5 shadow-sm">
            {TABS.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setTab(id)}
                className={`flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-all ${
                  tab === id
                    ? "bg-ink text-app shadow-sm"
                    : "text-soft hover:bg-hover hover:text-ink"
                }`}
              >
                <Icon size={15} />
                <span className="hidden sm:inline">{label}</span>
              </button>
            ))}
          </nav>
        </div>
      </header>
      <main className="flex-1 animate-fade-in">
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
