import { Link, useLocation, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { useRequest } from "../lib/hooks";
import type { Entry, Kind } from "../lib/model";
import { TransactionForm } from "../features/transactions/Form";
import { Failed, Loading } from "../components/ui";
export function Editor({ kind }: { kind?: Kind }) {
  const { id } = useParams();
  const { state } = useLocation();
  const back = state?.back?.startsWith("/history") ? state.back : "/";
  const { data, error } = useRequest<Entry>(id ? "/transactions/" + id : "");
  if (error) return <Failed error={error} />;
  if (id && !data) return <Loading />;
  return (
    <div className="max-w-[540px] mx-auto">
      <Link to={back} replace className="textlink mb-5">
        <ArrowLeft size={18} />
        Back to {back === "/" ? "dashboard" : "history"}
      </Link>
      <TransactionForm
        key={id ?? kind}
        initial={data}
        kind={data?.type ?? kind ?? "EXPENSE"}
        back={back}
      />
    </div>
  );
}
