import { useMutation } from "@tanstack/react-query";
import { createFileRoute, notFound, type ErrorComponentProps } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";

import { QuotePanel, type QuoteSubmit } from "@/components/quote/QuotePanel";
import { CARD_PAYMENTS_LIVE } from "@/lib/quote";
import { getPublicWidget, submitLead } from "@/lib/quotes.functions";

export const Route = createFileRoute("/embed/$widgetId")({
  loader: async ({ params }) => {
    const widget = await getPublicWidget({ data: { widgetId: params.widgetId } });
    if (!widget) throw notFound();
    return widget;
  },
  head: ({ loaderData }) => ({
    meta: [
      {
        title: loaderData
          ? `${loaderData.business_name} — Instant quote`
          : "Instant quote — QuotePanel",
      },
      { name: "description", content: "Flip on the jobs you need for an instant guide price." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: EmbedPage,
  notFoundComponent: EmbedNotFound,
  errorComponent: EmbedError,
});

function EmbedPage() {
  const widget = Route.useLoaderData();
  const { widgetId } = Route.useParams();
  const send = useServerFn(submitLead);
  const mutation = useMutation({ mutationFn: send });

  const onSubmit: QuoteSubmit = (input) => mutation.mutateAsync({ data: { ...input, widgetId } });

  return (
    <main className="min-h-screen bg-background p-4 sm:p-6">
      <QuotePanel
        config={widget}
        onSubmit={onSubmit}
        cardEnabled={CARD_PAYMENTS_LIVE}
        className="mx-auto max-w-5xl"
      />
    </main>
  );
}

function EmbedNotFound() {
  return (
    <main className="grid min-h-screen place-items-center bg-background p-8 text-center">
      <p className="font-mono text-sm text-muted-foreground">Quote panel not found.</p>
    </main>
  );
}

function EmbedError({ error }: ErrorComponentProps) {
  console.error(error);
  return (
    <main className="grid min-h-screen place-items-center bg-background p-8 text-center">
      <p className="font-mono text-sm text-muted-foreground">
        This quote panel could not load. Please refresh the page.
      </p>
    </main>
  );
}
