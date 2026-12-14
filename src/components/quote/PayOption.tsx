import type { LucideIcon } from "lucide-react";

type Props = {
  icon: LucideIcon;
  title: string;
  sub: string;
  badge?: string;
  disabled: boolean;
  onClick: () => void | Promise<void>;
};

export function PayOption({ icon: Icon, title, sub, badge, disabled, onClick }: Props) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className="flex w-full items-start gap-4 rounded-sm border border-border p-5 text-left transition hover:-translate-y-0.5 hover:border-primary/60 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50"
    >
      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground">
        <Icon className="h-5 w-5" aria-hidden="true" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex flex-wrap items-center gap-2">
          <span className="font-display text-2xl uppercase leading-none tracking-wide">
            {title}
          </span>
          {badge ? (
            <span className="rounded-full border border-primary/40 bg-primary/15 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-primary">
              {badge}
            </span>
          ) : null}
        </span>
        <span className="mt-1.5 block text-sm text-muted-foreground">{sub}</span>
      </span>
    </button>
  );
}
