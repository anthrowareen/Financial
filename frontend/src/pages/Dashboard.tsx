import { ArrowRight, Plus } from "lucide-react";
import { Link } from "react-router-dom";
import { Entries, Failed, Loading } from "../components/ui";
import { Balance } from "../features/dashboard/Balance";
import { useRequest } from "../lib/hooks";
import { displayDate, type Summary } from "../lib/model";

export function Actions() {
  return (
    <div className="actions">
      <Link className="btn secondary" to="/new/income">
        <Plus />
        Add income
      </Link>
      <Link className="btn primary" to="/new/expense">
        <Plus />
        Add expense
      </Link>
    </div>
  );
}
export function Dashboard() {
  const { data, error } = useRequest<Summary>("/dashboard/summary");
  if (error) return <Failed error={error} />;
  if (!data) return <Loading />;
  return (
    <>
      <div className="heading">
        <div>
          <h1>Dashboard</h1>
          <p>{displayDate(data.day, true)}</p>
        </div>
        <Actions />
      </div>
      <div className="balances">
        <Balance currency="USD" totals={data.USD} />
        <Balance currency="KHR" totals={data.KHR} />
      </div>
      <section className="panel">
        <div className="panelhead">
          <h2>Recent activity</h2>
          <Link className="textlink" to="/history">
            View all <ArrowRight size={17} />
          </Link>
        </div>
        <Entries items={data.recent} />
      </section>
    </>
  );
}
