"use client";
import { useEffect } from "react";
import { LogoMark } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => console.error(error), [error]);
  return (
    <main className="grid min-h-[70dvh] place-content-center justify-items-center px-6 text-center">
      <LogoMark size={56} /><h1 className="mt-6 text-2xl font-bold">Something went wrong</h1>
      <p className="mt-2 text-soft">Your saved work is not affected.{error.digest && ` Reference: ${error.digest}`}</p>
      <Button variant="primary" className="mt-6" onClick={reset}>Try again</Button>
    </main>
  );
}
