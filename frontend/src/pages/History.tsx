import { useSearchParams } from "react-router-dom";
import { Entries, Field, Failed, Loading } from "../components/ui";
import { useRequest } from "../lib/hooks";
import type { Entry } from "../lib/model";
import { Actions } from "./Dashboard";

export function History() {
  const [params, set] = useSearchParams();
  const from = params.get("from") || "",
    to = params.get("to") || "";
  const invalid = !!from && !!to && from > to;
  const { data, error } = useRequest<Entry[]>(
    invalid ? "" : "/transactions?" + params,
  );
  function change(name: string, value: string) {
    const q = new URLSearchParams(params);
    if (value) q.set(name, value);
    else q.delete(name);
    set(q, { replace: true });
  }
  return (
    <>
      <div className="heading">
        <div>
          <h1>Transaction history</h1>
          <p>Select a transaction to edit or delete it.</p>
        </div>
        <Actions />
      </div>
      <section className="panel">
        <div className="filters">
          <Field label="Type">
            <select
              value={params.get("type") || ""}
              onChange={(e) => change("type", e.target.value)}
            >
              <option value="">All types</option>
              <option value="INCOME">Income</option>
              <option value="EXPENSE">Expense</option>
            </select>
          </Field>
          <Field label="Currency">
            <select
              value={params.get("currency") || ""}
              onChange={(e) => change("currency", e.target.value)}
            >
              <option value="">All currencies</option>
              <option>USD</option>
              <option>KHR</option>
            </select>
          </Field>
          <Field label="From">
            <input
              type="date"
              value={from}
              onChange={(e) => change("from", e.target.value)}
            />
          </Field>
          <Field label="To">
            <input
              type="date"
              value={to}
              onChange={(e) => change("to", e.target.value)}
            />
          </Field>
          <button
            className="textlink"
            onClick={() => set({}, { replace: true })}
          >
            Clear filters
          </button>
        </div>
        {invalid ? (
          <p className="error mx-5 my-4">
            Choose an end date on or after the start date.
          </p>
        ) : error ? (
          <Failed error={error} />
        ) : data ? (
          <Entries items={data} filtered={params.size > 0} />
        ) : (
          <Loading />
        )}
      </section>
    </>
  );
}
