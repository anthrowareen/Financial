import { useState, useEffect } from "react";
import {
  Link,
  NavLink,
  Navigate,
  Route,
  Routes,
  useNavigate,
  useLocation,
} from "react-router-dom";
import { LogOut, LayoutDashboard, History as HistoryIcon } from "lucide-react";
import { Brand, Loading, Failed, Alert } from "../components/ui";
import { Auth } from "../features/auth/Auth";
import { Dashboard } from "../pages/Dashboard";
import { History } from "../pages/History";
import { Editor } from "../pages/Editor";
import { api, ApiError } from "../lib/api";
import { useAction } from "../lib/hooks";
import type { User } from "../lib/model";

export default function App() {
  const [user, setUser] = useState<User | null>();
  const [problem, setProblem] = useState("");
  const { run, busy, error } = useAction();
  const navigate = useNavigate(),
    { pathname } = useLocation();
  useEffect(() => {
    let current = true;
    api<User>("/auth/me")
      .then((u) => {
        if (current) setUser(u);
      })
      .catch((e) => {
        if (!current) return;
        if (e instanceof ApiError && e.status === 401) setUser(null);
        else setProblem(e.message);
      });
    return () => {
      current = false;
    };
  }, []);
  useEffect(() => {
    const expire = () => {
      setUser(null);
      navigate("/signin", { replace: true, state: { expired: true } });
    };
    window.addEventListener("finora:expired", expire);
    return () => window.removeEventListener("finora:expired", expire);
  }, [navigate]);
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  function logout() {
    void run(async () => {
      await api("/auth/logout", "POST", {});
      setUser(null);
      navigate("/signin", { replace: true });
    });
  }
  if (problem) return <Failed error={problem} />;
  if (user === undefined) return <Loading />;
  if (!user)
    return (
      <Routes>
        <Route
          path="/signin"
          element={<Auth key="in" signup={false} onLogin={setUser} />}
        />
        <Route
          path="/signup"
          element={<Auth key="up" signup onLogin={setUser} />}
        />
        <Route path="*" element={<Navigate to="/signin" replace />} />
      </Routes>
    );
  return (
    <>
      <header>
        <div className="wrap top">
          <Link to="/">
            <Brand />
          </Link>
          <nav>
            <NavLink to="/">
              <LayoutDashboard />
              Dashboard
            </NavLink>
            <NavLink to="/history">
              <HistoryIcon />
              History
            </NavLink>
          </nav>
          <div className="user">
            <span className="avatar">{user.name[0]?.toUpperCase()}</span>
            <strong className="truncate" title={user.email}>
              {user.name}
            </strong>
            <button
              onClick={logout}
              disabled={busy}
              aria-label="Sign out"
              title="Sign out"
            >
              <LogOut size={19} />
            </button>
          </div>
        </div>
      </header>
      <main className="wrap workspace">
        <Alert error={error} />
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/history" element={<History />} />
          <Route path="/new/income" element={<Editor kind="INCOME" />} />
          <Route path="/new/expense" element={<Editor kind="EXPENSE" />} />
          <Route path="/transactions/:id" element={<Editor />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <footer>
          Test release · Use sample data only. There are no backups.
        </footer>
      </main>
    </>
  );
}
