import { PawLoader } from "@/components/ui/paw-loader";
import { AlertTriangle, Loader2 } from "lucide-react";
import type { ReactNode } from "react";

export function PageHead({
  title,
  description,
  actions,
}: {
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <header className="adm-pagehead">
      <div>
        <h1 className="adm-display">{title}</h1>
        {description ? <p>{description}</p> : null}
      </div>
      {actions ? <div className="adm-bigline">{actions}</div> : null}
    </header>
  );
}

export function Card({
  children,
  className = "",
  padded = true,
}: {
  children: ReactNode;
  className?: string;
  padded?: boolean;
}) {
  return (
    <section
      className={`adm-card ${padded ? "adm-card-pad" : ""} ${className}`.trim()}
    >
      {children}
    </section>
  );
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="adm-empty">
      {icon}
      <h3>{title}</h3>
      {description ? <p>{description}</p> : null}
      {action ? <div style={{ marginTop: 8 }}>{action}</div> : null}
    </div>
  );
}

export function ErrorNote({ children }: { children: ReactNode }) {
  return (
    <div className="adm-error" role="alert">
      <AlertTriangle size={20} style={{ flex: "none", marginTop: 2 }} />
      <div>{children}</div>
    </div>
  );
}

export function InlineSpinner({ label }: { label?: string }) {
  return (
    <span
      style={{ display: "inline-flex", alignItems: "center", gap: 8 }}
      role="status"
      aria-live="polite"
    >
      <Loader2 size={18} className="animate-spin" aria-hidden />
      {label ? <span>{label}</span> : null}
    </span>
  );
}

export function FullScreenLoader({ label = "載入中…" }: { label?: string }) {
  return (
    <div
      className="admin-root"
      style={{
        display: "flex",
        minHeight: "100vh",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 12,
      }}
    >
      <PawLoader size={56} />
      <span style={{ color: "var(--adm-muted)", fontWeight: 600 }}>
        {label}
      </span>
    </div>
  );
}

export function Segmented<T extends string | number>({
  options,
  value,
  onChange,
  ariaLabel,
}: {
  options: { value: T; label: ReactNode }[];
  value: T;
  onChange: (value: T) => void;
  ariaLabel?: string;
}) {
  return (
    <div className="adm-seg" role="group" aria-label={ariaLabel}>
      {options.map(option => (
        <button
          key={option.value}
          type="button"
          data-active={value === option.value ? "true" : "false"}
          aria-pressed={value === option.value}
          onClick={() => onChange(option.value)}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

export function FormField({
  label,
  optional,
  hint,
  error,
  children,
  span2,
}: {
  label: string;
  optional?: string;
  hint?: string;
  error?: string;
  children: ReactNode;
  span2?: boolean;
}) {
  return (
    <div
      className={`adm-field ${span2 ? "adm-span-2" : ""}`.trim()}
      style={span2 ? { gridColumn: "1 / -1" } : undefined}
    >
      <label className="adm-label">
        {label}
        {optional ? <small>{optional}</small> : null}
      </label>
      {children}
      {error ? (
        <span style={{ color: "var(--adm-red)", fontSize: "0.85rem" }}>
          {error}
        </span>
      ) : hint ? (
        <span className="adm-hint">{hint}</span>
      ) : null}
    </div>
  );
}
