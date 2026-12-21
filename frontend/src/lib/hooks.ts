import { useEffect, useState, useRef } from "react";
import { api } from "./api";
export function useRequest<T>(path: string) {
  const [result, setResult] = useState<{
    path: string;
    data?: T;
    error?: string;
  }>({ path: "" });
  useEffect(() => {
    if (!path) return;
    let live = true;
    api<T>(path)
      .then((data) => {
        if (live) setResult({ path, data });
      })
      .catch((e) => {
        if (live) setResult({ path, error: e.message });
      });
    return () => {
      live = false;
    };
  }, [path]);
  return result.path === path ? result : { data: undefined, error: undefined };
}
export function useAction() {
  const lock = useRef(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function run(action: () => Promise<void>) {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    setError("");
    try {
      await action();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Please try again.");
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  return { run, busy, error };
}
