import type { Config } from "@netlify/functions";
import adminUi from "../lib/admin-ui.mjs";
import { isAdmin } from "../lib/auth.mjs";

// The admin dashboard is never a public file. Without a teacher session this returns only a password box.
const login = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Teacher sign-in</title><meta name="robots" content="noindex">
<style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#2a1f36;color:#f6f1ff;font:16px/1.5 system-ui,sans-serif;padding:16px}
form{display:grid;gap:12px;width:min(360px,100%)}h1{margin:0;font-size:28px}
input,button{font:inherit;min-height:46px;border-radius:12px;padding:0 12px}input{border:2px solid #4d3b63;background:#1c1426;color:#f6f1ff}
button{border:0;background:#8fe3c6;color:#13261f;font-weight:800;cursor:pointer}p{margin:0;min-height:24px;color:#ff5a3c;font-weight:700}</style></head>
<body><form id="f"><h1>Teacher sign-in</h1><label for="pw">Admin password</label><input id="pw" type="password" autocomplete="current-password" required><button>Sign in</button><p id="m" role="alert"></p></form>
<script>document.getElementById("f").addEventListener("submit",async e=>{e.preventDefault();const r=await fetch("/api/admin-login",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({password:document.getElementById("pw").value})});if(r.ok)location.reload();else document.getElementById("m").textContent=r.status===429?"Too many tries. Wait a minute.":"Wrong admin password."})</script></body></html>`;

export default async (req: Request) => {
  const ok = await isAdmin(req);
  return new Response(ok ? adminUi : login, {
    headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store", "x-robots-tag": "noindex" },
  });
};

export const config: Config = { path: ["/admin", "/admin.html"], method: "GET" };
