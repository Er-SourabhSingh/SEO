import { Camera, Play } from "lucide-react";
import { PLATFORM_LABEL, type Platform } from "@/lib/types";
import { cn } from "@/lib/utils";

/** Generic glyphs, not the platforms' trademarked logos. */
export function PlatformIcon({ platform, className }: { platform: Platform; className?: string }) {
  const Icon = platform === "youtube" ? Play : Camera;
  return <span aria-hidden className={cn("grid size-7 shrink-0 place-items-center rounded-lg text-white", platform === "youtube" ? "bg-youtube" : "bg-instagram", className)}><Icon className="size-1/2" /></span>;
}

export const PlatformTag = ({ platform }: { platform: Platform }) => (
  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-soft"><PlatformIcon platform={platform} className="size-5 rounded-md" />{PLATFORM_LABEL[platform]}</span>
);
