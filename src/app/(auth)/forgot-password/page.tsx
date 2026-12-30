import { AuthForm } from "@/components/auth/auth-form";
import { publicConfig } from "@/lib/server/public-config";

export const metadata = { title: "Forgot password" };

export default async function Page({ searchParams }: { searchParams: Promise<{ next?: string; error?: string }> }) {
  const { next, error } = await searchParams;
  return <AuthForm mode="forgot" config={publicConfig()} next={typeof next === "string" ? next : undefined} notice={error ? "That link has expired or was opened in a different browser. Try again." : undefined} />;
}
