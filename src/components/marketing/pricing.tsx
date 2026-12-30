import { Check, Clock } from "lucide-react";
import { Badge } from "@/components/ui/card";
import { PLANS, type Plan } from "@/lib/plans";
import { cn } from "@/lib/utils";

export function PricingCards({ action, current }: { action: (plan: Plan) => React.ReactNode; current?: string }) {
  return (
    <div className="grid gap-5 lg:grid-cols-3">
      {PLANS.map((p) => (
        <div key={p.id} className={cn("glass flex flex-col rounded-2xl p-6", p.id === "pro" && "border-violet/60 bg-violet/10")}>
          <div className="flex items-center justify-between"><h3 className="text-lg font-semibold">{p.name}</h3>{current === p.id && <Badge tone="good">Current plan</Badge>}</div>
          <p className="mt-3 text-4xl font-bold tracking-tight">{p.price}<span className="text-base font-normal text-faint"> / month</span></p>
          <p className="mt-2 text-sm text-soft">{p.blurb}</p>
          <ul className="mt-6 flex-1 space-y-3 text-sm">
            {p.features.map((f) => <li key={f} className="flex gap-2.5"><Check className="mt-0.5 size-4 shrink-0 text-good" aria-hidden />{f}</li>)}
            {p.planned?.map((f) => <li key={f} className="flex gap-2.5 text-faint"><Clock className="mt-0.5 size-4 shrink-0" aria-hidden />{f} (not yet available)</li>)}
          </ul>
          <div className="mt-6">{action(p)}</div>
        </div>
      ))}
    </div>
  );
}
