import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { KeyRound } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";

import { Logo } from "@/components/site/Logo";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { title: "Choose a new password — QuotePanel" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ResetPasswordPage,
});

type Phase = "checking" | "ready" | "invalid" | "done";

const FIELD =
  "w-full rounded-sm border border-input bg-background px-3 py-2.5 text-sm placeholder:text-muted-foreground focus-visible:border-primary focus-visible:outline-hidden";
const LABEL = "mb-1.5 block text-[11px] uppercase tracking-[0.2em] text-muted-foreground";
const BUTTON =
  "w-full bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground transition hover:brightness-110 disabled:opacity-50";

function ResetPasswordPage() {
  const navigate = useNavigate();
  const [phase, setPhase] = useState<Phase>("checking");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    const hash = new URLSearchParams(window.location.hash.replace(/^#/, ""));
    if (hash.get("error_description") || hash.get("error")) {
      setPhase("invalid");
      return undefined;
    }

    // Supabase reads the recovery token from the URL and turns it into a session.
    void supabase.auth.getSession().then(({ data, error: sessionError }) => {
      if (!active) return;
      if (sessionError || !data.session) {
        setPhase("invalid");
        return;
      }
      setPhase("ready");
    });

    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "PASSWORD_RECOVERY" && session) setPhase("ready");
    });
    return () => {
      active = false;
      data.subscription.unsubscribe();
    };
  }, []);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    if (password.length < 6) return setError("Password needs at least 6 characters.");
    if (password !== confirm) return setError("The two passwords don't match.");

    setBusy(true);
    try {
      const { error: updateError } = await supabase.auth.updateUser({ password });
      if (updateError) {
        return setError(
          updateError.message.toLowerCase().includes("should be different")
            ? "Please choose a password you haven't used before."
            : "Could not update your password. Request a new reset link and try again.",
        );
      }
      setPhase("done");
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="blueprint grid-drift flex min-h-screen flex-col items-center justify-center px-5 py-12">
      <Link to="/" className="mb-8 animate-in fade-in slide-in-from-top-4 duration-500">
        <Logo />
      </Link>

      <div className="w-full max-w-md rounded-md border border-border bg-card p-7 shadow-2xl animate-in fade-in zoom-in-95 slide-in-from-bottom-4 duration-500 sm:p-8">
        {phase === "checking" ? (
          <p className="text-sm text-muted-foreground">Checking your reset link…</p>
        ) : null}

        {phase === "invalid" ? (
          <div className="space-y-4">
            <h1 className="font-serif text-3xl leading-tight">This link has expired.</h1>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Reset links only work once and expire after a short while. Request a fresh one from
              the log in page.
            </p>
            <Link
              to="/auth"
              className="block w-full bg-primary px-5 py-3 text-center text-sm font-semibold text-primary-foreground hover:brightness-110"
            >
              Back to log in
            </Link>
          </div>
        ) : null}

        {phase === "done" ? (
          <div className="space-y-4 animate-in fade-in zoom-in-95 duration-300">
            <span className="pop-in grid h-12 w-12 place-items-center rounded-full bg-primary text-primary-foreground">
              <KeyRound className="h-6 w-6" aria-hidden="true" />
            </span>
            <h1 className="font-serif text-3xl leading-tight">Password updated.</h1>
            <p className="text-sm leading-relaxed text-muted-foreground">
              You're logged in with your new password. Other devices will need to log in again.
            </p>
            <button
              type="button"
              onClick={() => void navigate({ to: "/dashboard", replace: true })}
              className={BUTTON}
            >
              Open my dashboard
            </button>
          </div>
        ) : null}

        {phase === "ready" ? (
          <div className="animate-in fade-in slide-in-from-bottom-2 duration-300">
            <h1 className="font-serif text-3xl leading-tight">Choose a new password.</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Pick something at least 6 characters long that you don't use elsewhere.
            </p>
            <form onSubmit={submit} className="mt-6 space-y-4" noValidate>
              <div>
                <label htmlFor="reset-password" className={LABEL}>
                  New password
                </label>
                <input
                  id="reset-password"
                  type="password"
                  autoComplete="new-password"
                  maxLength={120}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={FIELD}
                />
              </div>
              <div>
                <label htmlFor="reset-confirm" className={LABEL}>
                  Confirm password
                </label>
                <input
                  id="reset-confirm"
                  type="password"
                  autoComplete="new-password"
                  maxLength={120}
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  className={FIELD}
                />
              </div>
              {error ? (
                <p role="alert" className="text-sm text-destructive">
                  {error}
                </p>
              ) : null}
              <button type="submit" disabled={busy} className={BUTTON}>
                {busy ? "Saving…" : "Save new password"}
              </button>
            </form>
          </div>
        ) : null}
      </div>
    </main>
  );
}
