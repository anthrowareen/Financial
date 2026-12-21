export type User = { id: string; name: string; email: string };
export type Kind = "INCOME" | "EXPENSE";
export type Currency = "USD" | "KHR";
export type Entry = {
  id: string;
  date: string;
  type: Kind;
  currency: Currency;
  category: string;
  amount: string;
  description: string | null;
};
export type Totals = {
  income: string;
  expenses: string;
  balance: string;
  today: string;
};
export type Summary = {
  day: string;
  USD: Totals;
  KHR: Totals;
  recent: Entry[];
};

export function money(value: string, currency: Currency) {
  const [whole, cents = "00"] = value.replace(/^-/, "").split(".");
  return (
    (value.startsWith("-") ? "−" : "") +
    (currency === "USD" ? "$" : "៛") +
    whole.replace(/\B(?=(\d{3})+(?!\d))/g, ",") +
    (currency === "KHR" && cents === "00" ? "" : "." + cents)
  );
}
export function today() {
  return new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Asia/Phnom_Penh",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}
export function displayDate(date: string, long = false) {
  return new Intl.DateTimeFormat("en-US", {
    dateStyle: long ? "full" : "medium",
    timeZone: "UTC",
  }).format(new Date(date));
}
