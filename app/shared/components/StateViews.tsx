import type { ReactNode } from "react";
import { AlertTriangle, RefreshCw } from "lucide-react";
import { getErrorMessage } from "~/shared/api";

export function PageLoader({ label = "Loading..." }: { label?: string }) {
  return (
    <div className="state-view" role="status" aria-live="polite">
      <span className="spinner spinner--lg" aria-hidden="true" />
      <p className="muted-text">{label}</p>
    </div>
  );
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <section className="card state-view">
      <div className="state-view__icon" aria-hidden="true">
        {icon}
      </div>
      <h2 className="state-view__title">{title}</h2>
      <p className="state-view__text">{description}</p>
      {action && <div style={{ marginTop: "0.5rem" }}>{action}</div>}
    </section>
  );
}

export function ErrorState({
  title = "Something went wrong",
  error,
  onRetry,
}: {
  title?: string;
  error: unknown;
  onRetry?: () => void;
}) {
  return (
    <section className="card state-view" role="alert">
      <div
        className="state-view__icon"
        style={{ background: "var(--color-danger-soft)", color: "var(--color-danger)" }}
        aria-hidden="true"
      >
        <AlertTriangle size={26} />
      </div>
      <h2 className="state-view__title">{title}</h2>
      <p className="state-view__text">{getErrorMessage(error)}</p>
      {onRetry && (
        <button type="button" className="btn btn--primary" onClick={onRetry}>
          <RefreshCw size={16} aria-hidden="true" />
          Try again
        </button>
      )}
    </section>
  );
}

export function ProductGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div className="product-grid" aria-label="Loading products" role="status">
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="product-card" aria-hidden="true">
          <div className="skeleton" style={{ aspectRatio: "4 / 3", borderRadius: 0 }} />
          <div className="product-card__body">
            <div className="skeleton" style={{ height: 14, width: "45%" }} />
            <div className="skeleton" style={{ height: 18, width: "90%" }} />
            <div className="skeleton" style={{ height: 18, width: "65%" }} />
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginTop: "0.75rem",
              }}
            >
              <div className="skeleton" style={{ height: 22, width: "36%" }} />
              <div className="skeleton" style={{ height: 34, width: "38%" }} />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
