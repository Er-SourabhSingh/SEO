import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

const PUBLIC = /^\/(login|register|forgot-password|auth)(\/|$)/;

/** Refreshes the Supabase session and guards app pages (R-AUTH-4). */
export async function proxy(request: NextRequest) {
  const read = (n: string) => process.env[n]?.trim();
  const url = read("NEXT_PUBLIC_SUPABASE_URL");
  const key = read("NEXT_PUBLIC_SUPABASE_ANON_KEY");
  if (!url || !key) return NextResponse.next();

  let response = NextResponse.next({ request });
  const supabase = createServerClient(url, key, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (list) => {
        list.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        list.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });
  const { data: { user } } = await supabase.auth.getUser();
  const path = request.nextUrl.pathname;

  const redirect = (to: string) => {
    const target = NextResponse.redirect(new URL(to, request.url));
    response.cookies.getAll().forEach((c) => target.cookies.set(c));
    return target;
  };
  if (!user && !PUBLIC.test(path) && path !== "/reset-password") return redirect(`/login?next=${encodeURIComponent(path)}`);
  if (user && PUBLIC.test(path) && !path.startsWith("/auth")) return redirect("/dashboard");
  return response;
}

// API routes check the session themselves and answer with JSON. The landing page and static files stay public.
export const config = {
  matcher: ["/((?!api|_next|$|.*\\..*).*)"],
};
