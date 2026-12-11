import type { Config } from "@netlify/functions";
import { passwordOk, sessionCookie, clearCookie } from "../lib/auth.mjs";

// POST /api/admin-login {password} sets the teacher session; POST /api/admin-logout clears it.
export default async (req: Request) => {
  if (new URL(req.url).pathname.endsWith("logout")) {
    return new Response(null, { status: 204, headers: { "set-cookie": clearCookie, "cache-control": "no-store" } });
  }
  let b: any = {};
  try { b = await req.json(); } catch {}
  if (!passwordOk(b.password)) return Response.json({ error: "Wrong admin password." }, { status: 401, headers: { "cache-control": "no-store" } });
  return new Response(null, { status: 204, headers: { "set-cookie": await sessionCookie(), "cache-control": "no-store" } });
};

export const config: Config = {
  path: ["/api/admin-login", "/api/admin-logout"],
  method: "POST",
  rateLimit: { windowLimit: 10, windowSize: 60, aggregateBy: ["ip", "domain"] },
};
