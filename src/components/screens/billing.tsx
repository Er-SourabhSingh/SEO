"use client";
import { Info } from "lucide-react";
import { useState } from "react";
import { PricingCards } from "@/components/marketing/pricing";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import type { Plan } from "@/lib/plans";
import { useApp } from "@/viewmodels/app-context";

export function BillingScreen() {
  const { usage } = useApp();
  const [plan, setPlan] = useState<Plan | null>(null);
  return (
    <>
      <p className="mb-6 flex gap-2.5 rounded-2xl border border-blue/25 bg-blue/10 p-4 text-sm text-soft"><Info className="mt-0.5 size-4 shrink-0 text-blue" aria-hidden />Online payments are not active. No one can be charged here, and every tool works on the Free plan.</p>
      <PricingCards current={usage?.plan} action={(p) => p.id === "free" ? <p className="py-3 text-center text-sm text-faint">Included with every account</p> : <Button className="w-full" variant={p.id === "pro" ? "primary" : "secondary"} onClick={() => setPlan(p)}>About {p.name}</Button>} />
      <Dialog open={!!plan} onClose={() => setPlan(null)} title={`${plan?.name} is not on sale yet`} description="A payment provider has not been connected, so upgrades cannot be bought.">
        <p className="text-sm leading-relaxed text-soft">The application owner can assign a plan by editing the user&apos;s row in the <code className="text-ink">subscriptions</code> table in Supabase. The new limits apply immediately.</p>
      </Dialog>
    </>
  );
}
