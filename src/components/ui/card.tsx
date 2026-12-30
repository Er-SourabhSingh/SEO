import { cn } from "@/lib/utils";

export const Card = ({ className, ...props }: React.ComponentProps<"div">) => <div className={cn("glass min-w-0 rounded-2xl p-5", className)} {...props} />;

export function Badge({ tone = "neutral", className, ...props }: React.ComponentProps<"span"> & { tone?: "neutral" | "good" | "warn" | "bad" | "violet" }) {
  const tones = { neutral: "bg-white/8 text-soft", good: "bg-good/15 text-good", warn: "bg-warn/15 text-warn", bad: "bg-bad/15 text-bad", violet: "bg-violet/20 text-[#c9b8ff]" };
  return <span className={cn("inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium", tones[tone], className)} {...props} />;
}

export function PageHeader({ title, children, actions }: { title: string; children?: React.ReactNode; actions?: React.ReactNode }) {
  return (
    <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{title}</h1>
        {children && <p className="mt-1.5 max-w-2xl text-soft">{children}</p>}
      </div>
      {actions}
    </header>
  );
}
