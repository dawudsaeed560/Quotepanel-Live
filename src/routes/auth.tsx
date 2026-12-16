import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { MailCheck } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";

import { Logo } from "@/components/site/Logo";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Log in or start your free trial — QuotePanel" },
      {
        name: "description",
        content: "Create your instant quote panel or log in to edit prices and see incoming quotes.",
      },
      { property: "og:title", content: "Log in or start your free trial — QuotePanel" },
      {
        property: "og:description",
        content: "Create your instant quote panel or log in to edit prices and see incoming quotes.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AuthPage,
});

type Mode = "signup" | "login" | "forgot";

const FIELD =
  "w-full rounded-sm border border-input bg-background px-3 py-2.5 text-sm placeholder:text-muted-foreground focus-visible:border-primary focus-visible:outline-hidden";
const LABEL = "mb-1.5 block text-[11px] uppercase tracking-[0.2em] text-muted-foreground";

function AuthPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<Mode>("signup");
  const [form, setForm] = useState({ business_name: "", email: "", password: "" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [confirmSentTo, setConfirmSentTo] = useState("");
  const [resetSentTo, setResetSentTo] = useState("");

  useEffect(() => {
    void supabase.auth.getSession().then(({ data }) => {
      if (data.session) void navigate({ to: "/dashboard", replace: true });
    });
  }, [navigate]);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    const email = form.email.trim().toLowerCase();
    if (mode === "signup" && form.business_name.trim().length < 2) {
      return setError("Please enter your business name.");
    }
    if (!/^\S+@\S+\.\S+$/.test(email)) return setError("Please enter a valid email address.");
    if (mode !== "forgot" && form.password.length < 6) {
      return setError("Password needs at least 6 characters.");
    }

    setBusy(true);
    try {
      if (mode === "forgot") {
        const { error: resetError } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${window.location.origin}/reset-password`,
        });
        if (resetError) {
          return setError(
            resetError.message.toLowerCase().includes("rate")
              ? "Too many reset emails requested. Please wait a few minutes and try again."
              : "Could not send the reset link. Please try again.",
          );
        }
        return setResetSentTo(email);
      }
      if (mode === "signup") {
        const { data, error: signUpError } = await supabase.auth.signUp({
          email,
          password: form.password,
          options: {
            data: { business_name: form.business_name.trim() },
            emailRedirectTo: `${window.location.origin}/auth`,
          },
        });
        if (signUpError) return setError(signUpError.message);
        if (data.session) return await navigate({ to: "/dashboard" });
        const { data: loginData } = await supabase.auth.signInWithPassword({
          email,
          password: form.password,
        });
        if (loginData?.session) return await navigate({ to: "/dashboard" });
        return setConfirmSentTo(email);
      }
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email,
        password: form.password,
      });
      if (signInError) {
        return setError(
          signInError.message === "Email not confirmed"
            ? "Please confirm your email first. Check your inbox for the link."
            : "Invalid email or password.",
        );
      }
      return await navigate({ to: "/dashboard" });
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
        {confirmSentTo ? (
          <div className="space-y-4 animate-in fade-in zoom-in-95 duration-300">
            <span className="pop-in grid h-12 w-12 place-items-center rounded-full bg-primary text-primary-foreground">
              <MailCheck className="h-6 w-6" aria-hidden="true" />
            </span>
            <h1 className="font-serif text-3xl leading-tight">Check your inbox.</h1>
            <p className="text-sm leading-relaxed text-muted-foreground">
              We sent a confirmation link to{" "}
              <span className="text-foreground">{confirmSentTo}</span>. Click it, then log in to
              open your panel.
            </p>
            <button
              type="button"
              onClick={() => {
                setConfirmSentTo("");
                setMode("login");
              }}
              className="w-full bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground hover:brightness-110"
            >
              Go to log in
            </button>
          </div>
        ) : resetSentTo ? (
          <div className="space-y-4 animate-in fade-in zoom-in-95 duration-300">
            <span className="pop-in grid h-12 w-12 place-items-center rounded-full bg-primary text-primary-foreground">
              <MailCheck className="h-6 w-6" aria-hidden="true" />
            </span>
            <h1 className="font-serif text-3xl leading-tight">Check your inbox.</h1>
            <p className="text-sm leading-relaxed text-muted-foreground">
              If an account exists for <span className="text-foreground">{resetSentTo}</span>, we
              sent a link to choose a new password. The link expires after a short while.
            </p>
            <button
              type="button"
              onClick={() => {
                setResetSentTo("");
                setMode("login");
              }}
              className="w-full bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground hover:brightness-110"
            >
              Back to log in
            </button>
          </div>
        ) : (
          <>
            {mode !== "forgot" ? (
              <div className="mb-6 grid grid-cols-2 gap-1 border border-border bg-background p-1">
                {(
                  [
                    ["signup", "Start free trial"],
                    ["login", "Log in"],
                  ] as const
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    aria-pressed={mode === key}
                    onClick={() => {
                      setMode(key);
                      setError("");
                    }}
                    className={cn(
                      "py-2 text-xs font-semibold uppercase tracking-wider transition-colors",
                      mode === key
                        ? "bg-primary text-primary-foreground"
                        : "text-muted-foreground hover:text-foreground",
                    )}
                  >
                    {label}
                  </button>
                ))}
              </div>
            ) : null}

            <h1 className="font-serif text-3xl leading-tight">
              {mode === "signup"
                ? "Create your quote panel."
                : mode === "forgot"
                  ? "Reset your password."
                  : "Welcome back."}
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {mode === "signup"
                ? "14-day free trial. Ready to embed in 60 seconds."
                : mode === "forgot"
                  ? "Enter your account email and we'll send you a reset link."
                  : "Log in to edit prices and see incoming quotes."}
            </p>

            <form
              key={mode}
              onSubmit={submit}
              className="mt-6 space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-300"
              noValidate
            >
              {mode === "signup" ? (
                <div>
                  <label htmlFor="auth-business" className={LABEL}>
                    Business name
                  </label>
                  <input
                    id="auth-business"
                    maxLength={80}
                    placeholder="e.g. Apex Electrical & EV"
                    value={form.business_name}
                    onChange={(e) => setForm({ ...form, business_name: e.target.value })}
                    className={FIELD}
                  />
                </div>
              ) : null}
              <div>
                <label htmlFor="auth-email" className={LABEL}>
                  Work email
                </label>
                <input
                  id="auth-email"
                  type="email"
                  autoComplete="email"
                  maxLength={120}
                  placeholder="you@yourbusiness.co.uk"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className={FIELD}
                />
              </div>
              {mode !== "forgot" ? (
                <div>
                  <div className="flex items-baseline justify-between gap-2">
                    <label htmlFor="auth-password" className={LABEL}>
                      Password
                    </label>
                    {mode === "login" ? (
                      <button
                        type="button"
                        onClick={() => {
                          setMode("forgot");
                          setError("");
                        }}
                        className="text-xs text-muted-foreground underline underline-offset-4 hover:text-foreground"
                      >
                        Forgot password?
                      </button>
                    ) : null}
                  </div>
                  <input
                    id="auth-password"
                    type="password"
                    autoComplete={mode === "signup" ? "new-password" : "current-password"}
                    maxLength={120}
                    placeholder="Min 6 characters"
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    className={FIELD}
                  />
                </div>
              ) : null}

              {error ? (
                <p role="alert" className="text-sm text-destructive">
                  {error}
                </p>
              ) : null}

              <button
                type="submit"
                disabled={busy}
                className="w-full bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground transition hover:brightness-110 disabled:opacity-50"
              >
                {busy
                  ? "Please wait…"
                  : mode === "signup"
                    ? "Create my panel"
                    : mode === "forgot"
                      ? "Send reset link"
                      : "Log in"}
              </button>

              {mode === "forgot" ? (
                <button
                  type="button"
                  onClick={() => {
                    setMode("login");
                    setError("");
                  }}
                  className="w-full text-center text-xs text-muted-foreground underline underline-offset-4 hover:text-foreground"
                >
                  Back to log in
                </button>
              ) : null}
            </form>
          </>
        )}
      </div>
    </main>
  );
}
