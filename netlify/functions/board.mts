import type { Config } from "@netlify/functions";
import { allRecords, summary, json } from "../lib/store.mjs";

// Public (behind the class password) leaderboard: names, points, levels cracked. No answers or tokens.
export default async (req: Request) => {
  const period = new URL(req.url).searchParams.get("period") || "";
  const rows = (await allRecords())
    .map(summary)
    .filter((r) => !period || r.period === period)
    .sort((a, b) => b.points - a.points || a.last - b.last);
  return json({ rows }, 200, {
    "cache-control": "no-store",
    "netlify-cdn-cache-control": "public, s-maxage=4, stale-while-revalidate=10",
  });
};

export const config: Config = { path: "/api/board", method: "GET" };
