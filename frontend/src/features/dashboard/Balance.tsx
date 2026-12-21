import {ArrowDownLeft,ArrowUpRight} from "lucide-react"
import {money,type Currency,type Totals} from "../../lib/model"
export function Balance({currency,totals}:{currency:Currency,totals:Totals}){
 const usd=currency==="USD"
 return <article className={"balance "+(usd?"usd":"khr")} aria-label={currency+" balance"}>
 <div className="flex items-center gap-2 font-bold"><span className="coin">{usd?"$":"៛"}</span>{currency} balance</div>
 <h2 className="break-all">{money(totals.balance,currency)}</h2>
 <div className="stats">
 <div><span><ArrowDownLeft/>Income</span><b>{money(totals.income,currency)}</b></div>
 <div><span><ArrowUpRight/>Expenses</span><b>{money(totals.expenses,currency)}</b></div>
 </div>
 <div className="today"><span>Spent today</span><b>{money(totals.today,currency)}</b></div>
 </article>
}
