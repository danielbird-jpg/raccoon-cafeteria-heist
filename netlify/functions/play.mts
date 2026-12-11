import type { Config } from "@netlify/functions";
import { makeLevels, check, shown, avail } from "../lib/gen.mjs";
import { store, key, json, view, body, isOver, LEVELS } from "../lib/store.mjs";

// One endpoint for a student's moves: { action: "answer" | "hint" | "state", code, token, level, answer }
export default async (req: Request) => {
  const b = await body(req);
  const s = store();
  const rec = await s.get(key(b.code), { type: "json" });
  if (!rec || rec.token !== b.token) return json({ error: "Session not found. Ask your teacher to free your codename, then start again." }, 403);
  if (b.action === "state") return json({ state: view(rec) });

  const i = Number(b.level);
  if (!Number.isInteger(i) || i < 0 || i >= LEVELS) return json({ error: "Unknown level." }, 400);
  if (isOver(rec)) return json({ error: "The heist clock has run out.", state: view(rec) }, 409);
  if (i > 0 && !rec.lv[i - 1].done) return json({ error: "Crack the previous level first.", state: view(rec) }, 409);
  const l = rec.lv[i];
  if (l.done) return json({ state: view(rec) });

  let result: any = {};
  if (b.action === "hint") {
    l.hint = true;
  } else if (b.action === "answer") {
    const L = makeLevels(rec.code);
    if (check(L, i, b.answer)) {
      l.got = avail(l, i); l.done = true; l.at = Date.now() - rec.start;
      result = { correct: true, shown: shown(L, i) };
    } else {
      l.wrong++;
      result = { correct: false };
    }
  } else return json({ error: "Unknown action." }, 400);

  await s.setJSON(key(rec.code), rec);
  return json({ ...result, state: view(rec) });
};

export const config: Config = { path: "/api/play", method: "POST" };
