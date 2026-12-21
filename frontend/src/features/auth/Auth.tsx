import { useState, type FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowRight,
  UserRound,
  CheckCircle2,
} from "lucide-react";
import { api } from "../../lib/api";
import type { User } from "../../lib/model";
import { useAction } from "../../lib/hooks";
import { Brand, Field, Submit, Alert } from "../../components/ui";
import { Landscape } from "../../components/Landscape";

export function Auth({
  signup,
  onLogin,
}: {
  signup: boolean;
  onLogin: (user: User) => void;
}) {
  const navigate = useNavigate(),
    { state } = useLocation();
  const [shown, setShown] = useState(false);
  const { run, busy, error } = useAction();
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const body = Object.fromEntries(new FormData(e.currentTarget));
    void run(async () => {
      if (signup) {
        await api("/auth/register", "POST", body);
        navigate("/signin", {
          state: { registered: body.email },
          replace: true,
        });
      } else {
        const user = await api<User>("/auth/login", "POST", body);
        onLogin(user);
        navigate("/", { replace: true });
      }
    });
  }
  return (
    <main className="auth">
      <section className="scene">
        <Brand />
        <div className="intro">
          <h1>
            Money made
            <br />
            <em>simple.</em>
          </h1>
          <p>
            Track your income and expenses in US dollars and Cambodian riel.
          </p>
        </div>
        <Landscape />
      </section>
      <section className="authbody">
        <div className="authbox">
          <div className="mobilebrand">
            <Brand />
          </div>
          <h2>{signup ? "Create your account" : "Welcome back"}</h2>
          <p className="sub">
            {signup
              ? "Start tracking your money with Finora."
              : "Sign in to your Finora account."}
          </p>
          {state?.registered && !signup && (
            <p role="status" className="notice">
              <CheckCircle2 size={18} />
              Account created. Sign in to continue.
            </p>
          )}
          {state?.expired && (
            <p role="alert" className="notice">
              Your session expired. Please sign in again.
            </p>
          )}
          <form onSubmit={submit} className="stack">
            {signup && (
              <Field label="Name">
                <div className="input-icon">
                  <UserRound />
                  <input
                    autoComplete="name"
                    name="name"
                    required
                    maxLength={80}
                    pattern=".*\S.*"
                    placeholder="Your name"
                  />
                </div>
              </Field>
            )}
            <Field label="Email address">
              <div className="input-icon">
                <Mail />
                <input
                  name="email"
                  defaultValue={state?.registered ?? ""}
                  type="email"
                  autoComplete="email"
                  required
                  maxLength={254}
                  placeholder="you@example.com"
                />
              </div>
            </Field>
            <Field label="Password">
              <div className="input-icon">
                <LockKeyhole />
                <input
                  name="password"
                  type={shown ? "text" : "password"}
                  autoComplete={signup ? "new-password" : "current-password"}
                  required
                  minLength={8}
                  maxLength={128}
                  placeholder={
                    signup ? "At least 8 characters" : "Enter your password"
                  }
                />
                <button
                  type="button"
                  className="eye"
                  onClick={() => setShown(!shown)}
                  aria-label={shown ? "Hide password" : "Show password"}
                >
                  {shown ? <EyeOff /> : <Eye />}
                </button>
              </div>
            </Field>
            <Alert error={error} />
            <Submit busy={busy}>
              {signup ? "Create account" : "Sign in"}
              <ArrowRight size={20} />
            </Submit>
          </form>
          <p className="switch">
            {signup ? "Already have an account?" : "Don’t have an account?"}{" "}
            <Link to={signup ? "/signin" : "/signup"}>
              {signup ? "Sign in" : "Sign up"}
            </Link>
          </p>
        </div>
      </section>
    </main>
  );
}
