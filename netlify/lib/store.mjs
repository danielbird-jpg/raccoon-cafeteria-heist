import { getStore } from "@netlify/blobs";
import { MINUTES, PTS, norm } from "./gen.mjs";

export const store = () => getStore({ name: "heist", consistency: "strong" });
export const key = (code) => "s/" + norm(code);
export const json = (body, status = 200, headers = {}) =>
  Response.json(body, { status, headers: { "cache-control": "no-store", ...headers } });

export function isOver(rec, now = Date.now()) {
  return rec.lv.every((l) => l.done) || now - rec.start > MINUTES * 60000 + 15000;
}
export function points(rec) {
  return rec.lv.reduce((a, l) => a + l.got, 0);
}
// What the student's own browser is allowed to see about their record.
export function view(rec) {
  return {
    code: rec.code, lang: rec.lang, period: rec.period, start: rec.start,
    now: Date.now(), over: isOver(rec), points: points(rec),
    lv: rec.lv.map((l) => ({ done: l.done, wrong: l.wrong, hint: l.hint, got: l.got, at: l.at })),
  };
}
export function summary(rec) {
  return {
    code: rec.code, lang: rec.lang, period: rec.period || "", points: points(rec),
    mask: rec.lv.reduce((a, l, i) => a | (l.done ? 1 << i : 0), 0),
    last: Math.max(0, ...rec.lv.map((l) => l.at)), over: isOver(rec),
  };
}
export async function allRecords() {
  const s = store();
  const { blobs } = await s.list({ prefix: "s/" });
  const recs = await Promise.all(blobs.map((b) => s.get(b.key, { type: "json" })));
  return recs.filter(Boolean);
}
export async function body(req) {
  try { return await req.json(); } catch { return {}; }
}
export const LEVELS = PTS.length;
