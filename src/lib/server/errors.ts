import { NextResponse } from "next/server";
import { ZodError } from "zod";

export class AppError extends Error {
  constructor(public status: number, message: string, public code: string) {
    super(message);
  }
}

/** Wraps a route handler so every failure becomes a readable JSON error. */
export const route = (handler: (req: Request) => Promise<unknown>) => async (req: Request) => {
  try {
    return NextResponse.json(await handler(req), { headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    if (e instanceof AppError) return NextResponse.json({ error: e.message, code: e.code }, { status: e.status });
    if (e instanceof ZodError) return NextResponse.json({ error: e.issues[0]?.message ?? "Invalid input", code: "invalid_input" }, { status: 400 });
    console.error("[api]", e);
    return NextResponse.json({ error: "Something went wrong. Try again.", code: "internal" }, { status: 500 });
  }
};

export async function readJson(req: Request, maxBytes = 64_000): Promise<unknown> {
  const text = await req.text();
  if (text.length > maxBytes) throw new AppError(413, "The request is too large.", "too_large");
  try {
    return JSON.parse(text);
  } catch {
    throw new AppError(400, "The request is not valid JSON.", "invalid_json");
  }
}
