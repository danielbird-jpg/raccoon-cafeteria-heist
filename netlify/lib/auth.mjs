// Teacher session: a signed, expiring cookie. The admin page and API need it; students never get one.
const NAME = "heist_admin";
const HOURS = 12;

async function sign(text) {
  const secret = Netlify.env.get("ADMIN_PASSWORD") || "";
  const k = await crypto.subtle.importKey("raw", new TextEncoder().encode("heist|" + secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", k, new TextEncoder().encode(text));
  return btoa(String.fromCharCode(...new Uint8Array(sig))).replace(/[+/=]/g, (c) => ({ "+": "-", "/": "_", "=": "" }[c]));
}
function same(a, b) {
  const x = new TextEncoder().encode(String(a)), y = new TextEncoder().encode(String(b));
  let d = x.length ^ y.length;
  for (let i = 0; i < Math.max(x.length, y.length); i++) d |= (x[i] ?? 0) ^ (y[i] ?? 0);
  return d === 0;
}
export function passwordOk(given) {
  const pass = Netlify.env.get("ADMIN_PASSWORD") || "";
  return pass.length > 0 && same(given || "", pass);
}
export async function sessionCookie() {
  const exp = Date.now() + HOURS * 3600000;
  const value = exp + "." + (await sign("admin|" + exp));
  return `${NAME}=${value}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${HOURS * 3600}`;
}
export const clearCookie = `${NAME}=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0`;
export async function isAdmin(req) {
  if (!Netlify.env.get("ADMIN_PASSWORD")) return false;
  const m = (req.headers.get("cookie") || "").match(new RegExp("(?:^|;\\s*)" + NAME + "=([^;]+)"));
  if (!m) return false;
  const [exp, sig] = m[1].split(".");
  if (!exp || !sig || Number(exp) < Date.now()) return false;
  return same(sig, await sign("admin|" + exp));
}
