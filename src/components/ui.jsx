import { Check } from "lucide-react";

export const inputCls =
  "w-full rounded-2xl border border-transparent bg-field px-4 py-3 text-sm text-ink placeholder:text-soft/60 outline-none transition-colors duration-200 focus:border-accent/60";

export const selectCls =
  "rounded-2xl border border-transparent bg-field px-3 py-3 text-sm text-ink outline-none transition-colors duration-200 focus:border-accent/60";

export const primaryBtn =
  "inline-flex items-center justify-center gap-2 rounded-2xl bg-accent px-5 py-2.5 text-sm font-semibold text-on-accent shadow-sm shadow-accent/20 transition-all duration-200 hover:brightness-110 disabled:opacity-50";

export const ghostBtn =
  "inline-flex items-center justify-center gap-1 rounded-xl px-3 py-2 text-sm text-soft transition-colors duration-200 hover:bg-hover hover:text-ink disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-soft";

export function IconTile({ icon: Icon, size = "md", className = "" }) {
  const dims = size === "lg" ? "h-16 w-16 rounded-3xl" : "h-10 w-10 rounded-xl";
  return (
    <span className={`flex shrink-0 items-center justify-center bg-hover text-accent ${dims} ${className}`}>
      <Icon size={size === "lg" ? 26 : 18} aria-hidden="true" />
    </span>
  );
}

export function PageHeader({ eyebrow, title, subtitle, action }) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-4">
      <div className="space-y-1.5">
        {eyebrow && <p className="text-sm font-semibold uppercase tracking-wide text-accent">{eyebrow}</p>}
        <h1 className="font-journal text-3xl font-semibold text-ink text-balance sm:text-4xl">{title}</h1>
        {subtitle && <p className="text-base text-soft">{subtitle}</p>}
      </div>
      {action}
    </header>
  );
}

export function Card({ icon, title, subtitle, action, children, className = "" }) {
  return (
    <section className={`min-w-0 rounded-3xl border border-line bg-card p-5 shadow-sm sm:p-7 ${className}`}>
      {title && (
        <div className="mb-5 flex items-start justify-between gap-3 sm:mb-6 sm:gap-4">
          <div className="flex min-w-0 items-center gap-3 sm:gap-4">
            {icon && <IconTile icon={icon} />}
            <div className="min-w-0">
              <h2 className="font-journal text-xl font-semibold leading-tight text-ink sm:text-2xl">{title}</h2>
              {subtitle && <p className="text-sm text-soft">{subtitle}</p>}
            </div>
          </div>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

export function EmptyState({ icon, title, text, children }) {
  return (
    <div className="flex flex-col items-center px-4 py-10 text-center">
      <IconTile icon={icon} size="lg" className="text-soft" />
      <p className="mt-5 font-journal text-lg font-semibold text-ink">{title}</p>
      {text && <p className="mt-1 max-w-sm text-sm leading-relaxed text-soft text-pretty">{text}</p>}
      {children && <div className="mt-5 w-full max-w-md">{children}</div>}
    </div>
  );
}

export function CheckBox({ checked, size = "md" }) {
  const dims = size === "sm" ? "h-5 w-5 rounded-lg" : "h-6 w-6 rounded-xl";
  return (
    <span
      className={`flex shrink-0 items-center justify-center border-2 transition-all duration-200 ${dims} ${
        checked ? "animate-gentle-pop border-sage bg-sage text-on-accent" : "border-line"
      }`}
    >
      {checked && <Check size={size === "sm" ? 12 : 14} strokeWidth={3} aria-hidden="true" />}
    </span>
  );
}

export function TimeInput({ id, value, onChange, className = "" }) {
  const [hh, mm] = (value || "").split(":");
  const hours = Array.from({ length: 24 }, (_, i) => String(i).padStart(2, "0"));
  const minutes = Array.from({ length: 60 }, (_, i) => String(i).padStart(2, "0"));

  const emit = (h, m) => {
    if (h === "" && m === "") { onChange(""); return; }
    onChange(`${h || "00"}:${m || "00"}`);
  };

  const selCls =
    "rounded-lg border border-line bg-card px-1.5 py-2 text-sm font-medium text-ink outline-none transition-colors duration-200 focus:border-accent/60 text-center appearance-none cursor-pointer hover:border-soft";

  return (
    <div className={`inline-flex items-center gap-1 ${className}`}>
      <select
        id={id ? `${id}-h` : undefined}
        aria-label="Hora"
        value={hh || ""}
        onChange={(e) => emit(e.target.value, mm || "00")}
        className={`${selCls} w-[4.2rem]`}
      >
        <option value="">--</option>
        {hours.map((h) => <option key={h} value={h}>{h}</option>)}
      </select>
      <span className="text-sm font-semibold text-soft">:</span>
      <select
        aria-label="Minuto"
        value={mm || ""}
        onChange={(e) => emit(hh || "00", e.target.value)}
        className={`${selCls} w-[4.2rem]`}
      >
        <option value="">--</option>
        {minutes.map((m) => <option key={m} value={m}>{m}</option>)}
      </select>
    </div>
  );
}

export function MoodPicker({ moods, value, onChange, compact = false }) {
  return (
    <div className="grid grid-cols-5 gap-2 sm:flex sm:flex-wrap sm:gap-3" role="radiogroup" aria-label="Humor">
      {moods.map((m) => {
        const selected = value === m.id;
        return (
          <button
            key={m.id}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => onChange(selected ? null : m.id)}
            className={`flex min-w-0 flex-col items-center gap-2 rounded-2xl border px-1 py-3 text-center text-[11px] font-medium leading-tight transition-all duration-200 sm:text-xs ${
              compact ? "sm:min-w-16 sm:px-3" : "sm:min-w-[4.5rem] sm:px-4 sm:py-4"
            } ${
              selected
                ? "border-accent bg-accent-soft text-accent shadow-lg shadow-accent/10"
                : "border-transparent bg-field text-soft hover:bg-hover hover:text-ink"
            }`}
          >
            <span
              className={`block rounded-full transition-transform duration-200 ${compact ? "h-6 w-6" : "h-7 w-7"} ${
                selected ? "scale-110 ring-2 ring-ink/70 ring-offset-2 ring-offset-accent-soft" : ""
              }`}
              style={{ backgroundColor: m.color }}
              aria-hidden="true"
            />
            {m.label}
          </button>
        );
      })}
    </div>
  );
}
