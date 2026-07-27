"use client";

import { PageShell } from "@/components/PageShell";
import { Button } from "@/components/ui/Button";

export function PrototypeSimplePage({
  title,
  heading,
  description,
  actions = [],
}: {
  title: string;
  heading?: string;
  description: string;
  actions?: Array<{ label: string; variant?: "primary" | "secondary" }>;
}) {
  return (
    <PageShell title={title}>
      <div className="mx-auto flex w-full max-w-[1400px] flex-col gap-6 px-5 py-6 xl:px-8">
        <section className="card rounded-[24px] p-6 shadow-[0_16px_36px_rgba(15,23,42,0.06)]">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div className="space-y-2">
              <div className="text-[26px] font-semibold tracking-[-0.03em] text-fg">{heading || title}</div>
              <p className="max-w-3xl text-sm leading-6 text-fg-subtle">{description}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              {actions.map((action) => (
                <Button key={action.label} variant={action.variant || "secondary"} disabled>
                  {action.label}
                </Button>
              ))}
            </div>
          </div>
        </section>

        <section className="card rounded-[24px] p-6 shadow-[0_16px_36px_rgba(15,23,42,0.06)]">
          <div className="rounded-[20px] border border-dashed border-border bg-bg-subtle/30 px-6 py-14 text-center">
            <div className="text-lg font-semibold text-fg">Static Prototype Placeholder</div>
            <div className="mt-2 text-sm text-fg-subtle">
              This route is preserved visually in the prototype, but all live services, authentication, and write actions have been removed.
            </div>
          </div>
        </section>
      </div>
    </PageShell>
  );
}
