import { CircleAlert, type LucideIcon } from "lucide-react";
import { Button } from "./button";
import { Card } from "./card";

export function Empty({ icon: Icon, title, children }: { icon: LucideIcon; title: string; children?: React.ReactNode }) {
  return (
    <Card className="grid min-h-64 place-content-center justify-items-center border-dashed p-8 text-center">
      <span className="mb-4 grid size-12 place-items-center rounded-2xl bg-violet/15 text-[#c9b8ff]"><Icon className="size-6" aria-hidden /></span>
      <h2 className="font-semibold">{title}</h2>
      {children && <div className="mt-1.5 max-w-sm text-sm text-faint">{children}</div>}
    </Card>
  );
}

export function ErrorNote({ message, onRetry, children }: { message: string; onRetry?: () => void; children?: React.ReactNode }) {
  return (
    <div role="alert" className="flex flex-wrap items-center gap-3 rounded-2xl border border-bad/30 bg-bad/10 p-4 text-sm">
      <CircleAlert className="size-5 shrink-0 text-bad" aria-hidden />
      <p className="min-w-0 flex-1 basis-48">{message}</p>
      {children}
      {onRetry && <Button size="sm" onClick={onRetry}>Try again</Button>}
    </div>
  );
}

export const Skeleton = ({ rows = 4, label = "Loading" }: { rows?: number; label?: string }) => (
  <div role="status" aria-label={label} className="space-y-3">
    {Array.from({ length: rows }, (_, i) => <div key={i} className="h-20 animate-pulse rounded-2xl bg-white/5" />)}
  </div>
);
