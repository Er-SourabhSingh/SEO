"use client";
import { useId } from "react";
import { cn } from "@/lib/utils";

// 16px on touch screens: iOS zooms the page when a focused field is smaller.
const control = "w-full rounded-xl border border-line bg-field px-3.5 text-sm pointer-coarse:text-base text-ink placeholder:text-faint transition hover:border-overlay/25 focus:border-violet focus:outline-none aria-invalid:border-bad";

export const Input = ({ className, ...p }: React.ComponentProps<"input">) => <input className={cn(control, "h-11", className)} {...p} />;
export const Textarea = ({ className, ...p }: React.ComponentProps<"textarea">) => <textarea className={cn(control, "min-h-24 resize-y py-3 leading-relaxed", className)} {...p} />;
export const Select = ({ className, ...p }: React.ComponentProps<"select">) => <select className={cn(control, "h-11 [&>option]:bg-surface", className)} {...p} />;

type ControlProps = { id: string; "aria-invalid": boolean; "aria-describedby"?: string };
export function Field({ label, error, help, required, children }: { label: string; error?: string; help?: string; required?: boolean; children: (props: ControlProps) => React.ReactNode }) {
  const id = useId();
  const note = error ?? help;
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-sm font-medium text-soft">
        {label}{required && <span className="text-bad" aria-hidden> *</span>}
      </label>
      {children({ id, "aria-invalid": !!error, "aria-describedby": note ? `${id}-note` : undefined })}
      {note && <p id={`${id}-note`} className={cn("text-xs", error ? "text-bad" : "text-faint")}>{note}</p>}
    </div>
  );
}

export function Segmented<T extends string>({ value, onChange, options, label }: { value: T; onChange: (v: T) => void; options: { value: T; label: string }[]; label: string }) {
  return (
    <div role="group" aria-label={label} className="inline-flex max-w-full overflow-x-auto rounded-xl border border-line bg-field p-1">
      {options.map((o) => (
        <button key={o.value} type="button" aria-pressed={o.value === value} onClick={() => onChange(o.value)}
          className={cn("whitespace-nowrap rounded-lg px-3.5 py-1.5 text-sm font-medium transition", o.value === value ? "bg-violet/25 text-ink" : "text-faint hover:text-ink")}>
          {o.label}
        </button>
      ))}
    </div>
  );
}
