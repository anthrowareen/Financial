import {
  ArrowDownLeft,
  ArrowUpRight,
  ChevronRight,
  LoaderCircle,
  ReceiptText,
} from "lucide-react";
import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { displayDate, money, type Entry } from "../lib/model";

export function Brand() {
  return (
    <span className="brand">
      <img src="/favicon.svg" width="39" height="39" alt="" />
      Finora
    </span>
  );
}
export function Field({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <label className="field">
      <span>{label}</span>
      {children}
    </label>
  );
}
export function Submit({
  busy,
  children,
}: {
  busy: boolean;
  children: ReactNode;
}) {
  return (
    <button disabled={busy} className="btn primary w-full" type="submit">
      {busy ? (
        <>
          <LoaderCircle className="animate-spin" />
          Saving…
        </>
      ) : (
        children
      )}
    </button>
  );
}
export function Alert({ error }: { error: string }) {
  return error ? (
    <p className="error" role="alert">
      {error}
    </p>
  ) : null;
}
export function Loading() {
  return (
    <div className="loading" role="status">
      <LoaderCircle className="animate-spin" />
      Loading…
    </div>
  );
}
export function Failed({ error }: { error: string }) {
  return (
    <div className="loading flex-col">
      <Alert error={error} />
      <button className="btn secondary" onClick={() => location.reload()}>
        Try again
      </button>
    </div>
  );
}
export function Entries({
  items,
  filtered = false,
}: {
  items: Entry[];
  filtered?: boolean;
}) {
  if (!items.length)
    return (
      <div className="empty">
        <ReceiptText size={32} />
        <h3>{filtered ? "No matching transactions" : "No transactions yet"}</h3>
        <p>
          {filtered
            ? "Try changing your filters."
            : "Add your first income or expense to see it here."}
        </p>
      </div>
    );
  return (
    <ul>
      {items.map((t) => {
        const plus = t.type === "INCOME";
        return (
          <li key={t.id}>
            <Link
              className={
                money(t.amount, t.currency).length > 14
                  ? "entry wide-entry"
                  : "entry"
              }
              to={"/transactions/" + t.id}
              state={{ back: location.pathname + location.search }}
            >
              <span className={"bubble " + (plus ? "in" : "out")}>
                {plus ? <ArrowDownLeft /> : <ArrowUpRight />}
              </span>
              <span className="min-w-0 flex-1">
                <strong className="block truncate">{t.category}</strong>
                <small className="block truncate">
                  {displayDate(t.date)}
                  {t.description ? " • " + t.description : ""}
                </small>
              </span>
              <span className="text-right min-w-0 max-w-[48%]">
                <strong className={"break-all " + (plus ? "positive" : "")}>
                  {plus ? "+" : "−"}
                  {money(t.amount, t.currency)}
                </strong>
                <small className="block">{t.currency}</small>
              </span>
              <ChevronRight className="chevron" size={17} />
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
