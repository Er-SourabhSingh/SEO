import Image from "next/image";
import { cn } from "@/lib/utils";

export const LogoMark = ({ size = 36, className }: { size?: number; className?: string }) => <Image src="/icon.svg" alt="" width={size} height={size} className={className} unoptimized priority />;

export const Logo = ({ className }: { className?: string }) => (
  <span className={cn("flex items-center gap-2.5 text-lg font-bold tracking-tight whitespace-nowrap", className)}>
    <LogoMark /> <span>RankBoost <span className="brand-text">AI</span></span>
  </span>
);

export const LoadingScreen = () => (
  <div role="status" aria-label="Loading RankBoost AI" className="grid min-h-dvh place-content-center justify-items-center gap-4">
    <LogoMark size={72} className="animate-pulse" />
    <p className="text-sm text-faint">Create Better. Rank Smarter. Grow Faster.</p>
  </div>
);
