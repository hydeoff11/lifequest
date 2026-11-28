import { useState } from "react";
import { BookOpen, CalendarDays, ListChecks, Target } from "lucide-react";
import { StoreProvider } from "./lib/store";
import Today from "./pages/Today";
import Habits from "./pages/Habits";
import Diary from "./pages/Diary";
import Plans from "./pages/Plans";

const TABS = [
  { id: "hoje", label: "Hoje", icon: CalendarDays, component: Today },
  { id: "habitos", label: "Hábitos", icon: ListChecks, component: Habits },
  { id: "diario", label: "Diário", icon: BookOpen, component: Diary },
  { id: "planos", label: "Planos", icon: Target, component: Plans },
];

export default function App() {
  const [tab, setTab] = useState("hoje");
  const Page = TABS.find((t) => t.id === tab).component;

  return (
    <StoreProvider>
      <div className="mx-auto flex min-h-screen w-full max-w-2xl flex-col px-4 pb-24">
        <header className="flex items-center justify-between py-5">
          <h1 className="text-xl font-bold tracking-tight text-stone-900">LifeQuest</h1>
          <nav className="flex gap-1 rounded-full border border-stone-200 bg-white p-1">
            {TABS.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setTab(id)}
                className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm transition ${
                  tab === id ? "bg-stone-900 text-white" : "text-stone-600 hover:bg-stone-100"
                }`}
              >
                <Icon size={14} />
                <span className="hidden sm:inline">{label}</span>
              </button>
            ))}
          </nav>
        </header>
        <main className="flex-1">
          <Page />
        </main>
      </div>
    </StoreProvider>
  );
}
