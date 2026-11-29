import { useEffect, useState } from "react";
import { BookHeart, CalendarDays, LayoutGrid, ListTodo, LogOut, Moon, Sun, Target } from "lucide-react";
import Auth from "./components/Auth";
import { StoreProvider, useStore } from "./lib/store";
import Today from "./pages/Today";
import Habits from "./pages/Habits";
import Diary from "./pages/Diary";
import Plans from "./pages/Plans";
import Goals from "./pages/Goals";
import Summary from "./pages/Summary";

const TABS = [
  { id: "hoje", label: "Hoje", icon: Sun, component: Today },
  { id: "habitos", label: "Hábitos", icon: CalendarDays, component: Habits },
  { id: "diario", label: "Diário", icon: BookHeart, component: Diary },
  { id: "planos", label: "Planos", icon: ListTodo, component: Plans },
  { id: "objetivos", label: "Objetivos", icon: Target, component: Goals },
  { id: "resumo", label: "Resumo", icon: LayoutGrid, component: Summary },
];

const THEME_KEY = "lifequest:theme";

function useTheme() {
  const [dark, setDark] = useState(() => {
    const saved = localStorage.getItem(THEME_KEY);
    return saved ? saved === "dark" : true;
  });

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    localStorage.setItem(THEME_KEY, dark ? "dark" : "light");
  }, [dark]);

  return [dark, () => setDark((d) => !d)];
}

function Logo() {
  return (
    <div className="flex items-center gap-3">
      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent text-on-accent shadow-md shadow-accent/25">
        <BookHeart size={20} aria-hidden="true" />
      </span>
      <div className="leading-none">
        <p className="font-journal text-xl font-semibold text-ink">LifeQuest</p>
        <p className="mt-0.5 text-[11px] text-soft">um diário aconchegante</p>
      </div>
    </div>
  );
}

function TabButton({ tab, active, onSelect, stacked = false }) {
  const Icon = tab.icon;
  return (
    <button
      onClick={() => onSelect(tab.id)}
      aria-current={active ? "page" : undefined}
      className={`flex items-center justify-center rounded-xl font-medium transition-all duration-200 ${
        stacked ? "flex-1 flex-col gap-1 px-1 py-2 text-[10px]" : "gap-2 px-3.5 py-2 text-sm"
      } ${active ? "bg-accent text-on-accent shadow-md shadow-accent/25" : "text-soft hover:bg-hover hover:text-ink"}`}
    >
      <Icon size={stacked ? 18 : 16} aria-hidden="true" />
      {tab.label}
    </button>
  );
}

function Shell() {
  const [tab, setTab] = useState("hoje");
  const [dark, toggleTheme] = useTheme();
  const { user, authReady, supabaseEnabled, logout } = useStore();
  const Page = TABS.find((t) => t.id === tab).component;

  const selectTab = (id) => {
    setTab(id);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Com Supabase configurado: exige login. Sem: modo local livre.
  if (!authReady) {
    return <div className="flex min-h-screen items-center justify-center bg-app text-soft">Carregando...</div>;
  }
  if (supabaseEnabled && !user) {
    return <Auth />;
  }

  const iconBtn = "rounded-xl border border-line bg-card p-2.5 text-soft transition-colors duration-200 hover:text-ink hover:bg-hover";

  return (
    <div className="flex min-h-screen flex-col overflow-x-clip">
      <header className="sticky top-0 z-20 border-b border-line/70 bg-app/85 backdrop-blur-md">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-5">
          <Logo />
          <nav
            aria-label="Seções"
            className="hidden items-center gap-1 rounded-2xl border border-line bg-card p-1.5 shadow-lg shadow-black/10 lg:flex"
          >
            {TABS.map((t) => (
              <TabButton key={t.id} tab={t} active={tab === t.id} onSelect={selectTab} />
            ))}
          </nav>
          <div className="flex items-center gap-2">
            {user && (
              <button onClick={logout} title={`Sair (${user.email})`} aria-label="Sair" className={iconBtn}>
                <LogOut size={17} />
              </button>
            )}
            <button
              onClick={toggleTheme}
              title={dark ? "Tema claro" : "Tema escuro"}
              aria-label={dark ? "Ativar tema claro" : "Ativar tema escuro"}
              className={iconBtn}
            >
              {dark ? <Sun size={17} /> : <Moon size={17} />}
            </button>
          </div>
        </div>
      </header>

      <main key={tab} className="mx-auto w-full max-w-4xl min-w-0 flex-1 animate-fade-in px-4 pb-32 pt-8 sm:px-5 sm:pt-10 lg:pb-16">
        <Page />
      </main>

      <nav
        aria-label="Seções"
        className="fixed inset-x-3 bottom-3 z-20 flex gap-1 rounded-2xl border border-line bg-card/95 p-1.5 shadow-xl shadow-black/20 backdrop-blur-md lg:hidden"
      >
        {TABS.map((t) => (
          <TabButton key={t.id} tab={t} active={tab === t.id} onSelect={selectTab} stacked />
        ))}
      </nav>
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
