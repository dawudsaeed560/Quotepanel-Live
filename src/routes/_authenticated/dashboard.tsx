import { useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import {
  Link,
  createFileRoute,
  useNavigate,
  useRouter,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { Check, Copy, ExternalLink, LogOut } from "lucide-react";
import { useState } from "react";

import { LeadsInbox } from "@/components/dashboard/LeadsInbox";
import { WidgetBuilder } from "@/components/dashboard/WidgetBuilder";
import { Logo } from "@/components/site/Logo";
import { supabase } from "@/integrations/supabase/client";
import { myLeadsQuery, myWidgetQuery } from "@/lib/dashboard-queries";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/dashboard")({
  loader: async ({ context }) => {
    const widget = await context.queryClient.ensureQueryData(myWidgetQuery(context.user.id));
    if (widget) await context.queryClient.ensureQueryData(myLeadsQuery(widget.widget_id));
  },
  head: () => ({
    meta: [{ title: "Dashboard — QuotePanel" }, { name: "robots", content: "noindex" }],
  }),
  component: Dashboard,
  errorComponent: DashboardError,
  notFoundComponent: DashboardNotFound,
});

type Tab = "builder" | "leads";

function Dashboard() {
  const { user } = Route.useRouteContext();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { data: widget } = useSuspenseQuery(myWidgetQuery(user.id));
  const [tab, setTab] = useState<Tab>("builder");
  const [copied, setCopied] = useState(false);

  const signOut = async () => {
    await queryClient.cancelQueries();
    queryClient.clear();
    const { error } = await supabase.auth.signOut();
    // Even if the network call failed, clear this device's session so logout is real.
    if (error) await supabase.auth.signOut({ scope: "local" });
    await navigate({ to: "/auth", replace: true });
  };

  if (!widget) {
    return (
      <main className="grid min-h-screen place-items-center px-5 text-center">
        <div className="max-w-sm space-y-4">
          <h1 className="font-serif text-3xl">No quote panel on this account.</h1>
          <p className="text-sm text-muted-foreground">
            This account has no panel attached. Sign out and create a new account to get one.
          </p>
          <button
            type="button"
            onClick={signOut}
            className="bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground"
          >
            Log out
          </button>
        </div>
      </main>
    );
  }

  const publicUrl = `${window.location.origin}/embed/${widget.widget_id}`;
  const embedCode = `<iframe src="${publicUrl}" width="100%" height="760" style="border:0;max-width:1100px;" loading="lazy"></iframe>`;

  const copyEmbed = async () => {
    await navigator.clipboard.writeText(embedCode);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card/60 animate-in fade-in slide-in-from-top-4 duration-500">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-4">
          <div className="flex min-w-0 items-center gap-5">
            <Link to="/" aria-label="QuotePanel home">
              <Logo tagline="Dashboard" />
            </Link>
            <div className="min-w-0 border-l border-border pl-5">
              <p className="truncate font-display uppercase tracking-wide">
                {widget.business_name}
              </p>
              <p className="font-mono text-[11px] text-muted-foreground">
                Panel ID: {widget.widget_id}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <a
              href={publicUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 border border-border px-3.5 py-2 text-xs hover:border-muted-foreground/60"
            >
              Preview live <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
            <button
              type="button"
              onClick={signOut}
              className="inline-flex items-center gap-1.5 border border-border px-3.5 py-2 text-xs text-muted-foreground hover:text-foreground"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" /> Log out
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-8 px-5 py-8">
        <section className="flex flex-col justify-between gap-4 border border-primary/40 bg-primary/5 p-5 animate-in fade-in slide-in-from-bottom-3 duration-500 sm:p-6 md:flex-row md:items-center">
          <div className="min-w-0 flex-1">
            <p className="text-[11px] uppercase tracking-[0.2em] text-primary">
              1-line website embed code
            </p>
            <code className="mt-2 block overflow-x-auto whitespace-nowrap border border-border bg-background p-3 font-mono text-xs text-muted-foreground">
              {embedCode}
            </code>
          </div>
          <button
            type="button"
            onClick={copyEmbed}
            className="inline-flex shrink-0 items-center justify-center gap-2 bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground hover:brightness-110"
          >
            {copied ? (
              <Check className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Copy className="h-4 w-4" aria-hidden="true" />
            )}
            {copied ? "Copied" : "Copy embed"}
          </button>
        </section>

        <div className="flex flex-wrap gap-2">
          {(
            [
              ["builder", "Panel builder and prices"],
              ["leads", "Customer quotes"],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              aria-pressed={tab === key}
              onClick={() => setTab(key)}
              className={cn(
                "px-5 py-2.5 text-xs font-semibold uppercase tracking-wider transition-all duration-200 hover:-translate-y-0.5",
                tab === key
                  ? "bg-primary text-primary-foreground"
                  : "border border-border text-muted-foreground hover:text-foreground",
              )}
            >
              {label}
            </button>
          ))}
        </div>

        <div key={tab} className="animate-in fade-in slide-in-from-bottom-3 duration-400">
          {tab === "builder" ? (
            <WidgetBuilder userId={user.id} widget={widget} />
          ) : (
            <LeadsInbox widgetId={widget.widget_id} businessName={widget.business_name} />
          )}
        </div>
      </main>
    </div>
  );
}

function DashboardError({ error, reset }: ErrorComponentProps) {
  const router = useRouter();
  console.error(error);
  return (
    <main className="grid min-h-screen place-items-center px-5 text-center">
      <div className="space-y-4">
        <h1 className="font-serif text-3xl">Your dashboard didn't load.</h1>
        <button
          type="button"
          onClick={() => {
            void router.invalidate();
            reset();
          }}
          className="bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground"
        >
          Try again
        </button>
      </div>
    </main>
  );
}

function DashboardNotFound() {
  return (
    <main className="grid min-h-screen place-items-center px-5 text-center">
      <Link to="/" className="text-sm text-primary underline">
        Back to home
      </Link>
    </main>
  );
}
