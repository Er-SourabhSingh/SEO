"use client";
import { Monitor, Moon, Sun } from "lucide-react";
import { Toaster } from "sonner";
import { cn } from "@/lib/utils";
import { useTheme } from "@/viewmodels/use-theme";

const OPTIONS = [{ value: "light", label: "Light", icon: Sun }, { value: "dark", label: "Dark", icon: Moon }, { value: "system", label: "System", icon: Monitor }] as const;

export function ThemeToggle({ labels, vertical, className }: { labels?: boolean; vertical?: boolean; className?: string }) {
  const { theme, setTheme } = useTheme();
  return (
    <div role="group" aria-label="Theme" className={cn("flex w-fit rounded-xl border border-line bg-field p-1", vertical && "flex-col", className)}>
      {OPTIONS.map(({ value, label, icon: Icon }) => (
        <button key={value} type="button" aria-pressed={theme === value} aria-label={labels ? undefined : `${label} theme`} title={value === "system" ? "Follow this device" : label} onClick={() => setTheme(value)}
          className={cn("flex flex-1 items-center justify-center gap-2 rounded-lg px-2.5 py-1.5 text-sm font-medium transition pointer-coarse:py-2.5", theme === value ? "bg-violet/20 text-accent" : "text-faint hover:text-ink")}>
          <Icon className="size-4" aria-hidden />{labels && label}
        </button>
      ))}
    </div>
  );
}

export const AppToaster = () => <Toaster theme={useTheme().applied} position="bottom-right" richColors closeButton />;
