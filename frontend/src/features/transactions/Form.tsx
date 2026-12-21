import { useState, useRef, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Trash2 } from "lucide-react";
import { api } from "../../lib/api";
import { useAction } from "../../lib/hooks";
import { today, type Entry, type Kind } from "../../lib/model";
import { Alert, Field, Submit } from "../../components/ui";

export function TransactionForm({
  initial,
  kind,
  back,
}: {
  initial?: Entry;
  kind: Kind;
  back: string;
}) {
  const navigate = useNavigate();
  const dialog = useRef<HTMLDialogElement>(null);
  const [type, setType] = useState(kind);
  const income = type === "INCOME";
  const { run, busy, error } = useAction();
  const path = "/transactions" + (initial ? "/" + initial.id : "");
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const body = Object.fromEntries(new FormData(e.currentTarget));
    void run(async () => {
      await api(path, initial ? "PUT" : "POST", { ...body, type });
      navigate(back, { replace: true });
    });
  }
  function remove() {
    void run(async () => {
      await api(path, "DELETE");
      navigate(back, { replace: true });
    });
  }
  return (
    <section className="panel editor">
      <h1>
        {initial ? "Edit transaction" : income ? "Add income" : "Add expense"}
      </h1>
      <form className="stack" onSubmit={submit}>
        <div className="segmented" role="group" aria-label="Type">
          {(["EXPENSE", "INCOME"] as const).map((t) => (
            <button
              key={t}
              type="button"
              aria-pressed={type === t}
              onClick={() => setType(t)}
            >
              {t === "INCOME" ? "Income" : "Expense"}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-[1fr_105px] gap-3">
          <Field label="Amount">
            <input
              name="amount"
              inputMode="decimal"
              defaultValue={initial?.amount}
              required
              pattern="(?=.*[1-9])[0-9]{1,16}([.][0-9]{1,2})?"
              title="Enter a positive amount with up to two decimal places"
              placeholder="0.00"
            />
          </Field>
          <Field label="Currency">
            <select name="currency" defaultValue={initial?.currency}>
              <option>USD</option>
              <option>KHR</option>
            </select>
          </Field>
        </div>
        <Field label={income ? "Source" : "Category"}>
          <input
            required
            name="category"
            list="categories"
            autoComplete="off"
            maxLength={60}
            pattern=".*\S.*"
            placeholder={income ? "e.g. Salary" : "e.g. Food"}
            defaultValue={initial?.category}
          />
        </Field>
        <datalist id="categories">
          {(income
            ? ["Salary", "Freelance", "Gift", "Interest"]
            : [
                "Food",
                "Transport",
                "Shopping",
                "Housing",
                "Health",
                "Entertainment",
              ]
          ).map((v) => (
            <option key={v}>{v}</option>
          ))}
        </datalist>
        <Field label="Date">
          <input
            name="date"
            type="date"
            min="0001-01-01"
            max="9999-12-31"
            required
            defaultValue={initial?.date ?? today()}
          />
        </Field>
        <Field label="Note (optional)">
          <input
            name="description"
            placeholder="Add a short description"
            maxLength={300}
            defaultValue={initial?.description ?? ""}
          />
        </Field>
        <Alert error={error} />
        <div className="flex gap-3">
          <Link className="btn secondary" to={back} replace>
            Cancel
          </Link>
          <Submit busy={busy}>
            {initial ? "Save changes" : income ? "Save income" : "Save expense"}
          </Submit>
        </div>
      </form>
      {initial && (
        <>
          <button
            className="danger"
            disabled={busy}
            onClick={() => dialog.current?.showModal()}
          >
            <Trash2 size={17} />
            Delete transaction
          </button>
          <dialog className="confirm" ref={dialog}>
            <h2>Delete transaction?</h2>
            <p>
              This will permanently remove this entry from your history and
              totals.
            </p>
            <Alert error={error} />
            <div className="flex gap-3">
              <button
                className="btn secondary"
                onClick={() => dialog.current?.close()}
              >
                Cancel
              </button>
              <button
                className="btn destructive"
                disabled={busy}
                onClick={remove}
              >
                Delete
              </button>
            </div>
          </dialog>
        </>
      )}
    </section>
  );
}
