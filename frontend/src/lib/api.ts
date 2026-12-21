import type {User,Entry,Summary} from "./model"
const user:User={name:"Sokha",email:"sample@example.test",id:"1"}
const entry:Entry={id:"1",amount:"1500.00",type:"EXPENSE",currency:"KHR",date:"2026-12-21",category:"Coffee",description:null}
const totals={income:"2000.00",expenses:"1500.00",balance:"500.00",today:"1500.00"}
const summary:Summary={day:entry.date,USD:totals,KHR:totals,recent:[entry]}
let signed=false
export async function api<T>(path:string,_method="GET",_body?:unknown):Promise<T>{
 if(path==="/auth/login")signed=true
 if(path==="/auth/logout")signed=false
 if(path==="/auth/me"&&!signed)throw Error("Please sign in.")
 return (path.startsWith("/dashboard")?summary:path.startsWith("/transactions/")?entry:path.startsWith("/transactions")?[entry]:user) as T
}
