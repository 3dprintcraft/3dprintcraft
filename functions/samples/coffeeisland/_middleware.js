// Password gate for 3dprintcraft.gr/samples/coffeeisland only. The rest of the site is untouched.
// Set the password in Cloudflare: Pages project > Settings > Variables and Secrets > add secret CODE_COFFEEISLAND
// To make another client page, copy this file to functions/samples/<client>/_middleware.js and change the 3 lines below.
const BASE = "/samples/coffeeisland";
const SECRET = "CODE_COFFEEISLAND";
const COOKIE = "s_coffeeisland";

async function token(code) {
  const data = new TextEncoder().encode("3dpc:" + code);
  const hash = await crypto.subtle.digest("SHA-256", data);
  return [...new Uint8Array(hash)].map(b => b.toString(16).padStart(2, "0")).join("");
}

function loginPage(error) {
  return `<!DOCTYPE html><html lang="el"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow">
<title>Coffee Island</title>
<style>
*{box-sizing:border-box}body{margin:0;min-height:100vh;display:grid;place-items:center;background:#100b08;color:#f3e9dc;font:16px/1.5 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;padding:20px}
form{width:100%;max-width:340px;text-align:center}
h1{font:800 40px/1.05 "Arial Narrow",Arial,sans-serif;margin:0 0 24px}
input{width:100%;min-height:48px;border-radius:10px;border:1px solid #3a2c22;background:#1a130f;color:#f3e9dc;font-size:18px;text-align:center;letter-spacing:.2em}
input:focus{outline:3px solid #fba911;border-color:#fba911}
button{width:100%;min-height:48px;margin-top:12px;border:0;border-radius:999px;background:#fba911;color:#1b1310;font-weight:700;font-size:16px;cursor:pointer}
.e{color:#ff8a65;font-size:14px;margin-top:12px;min-height:21px}
footer{position:fixed;bottom:18px;left:0;right:0;text-align:center;color:#8d7f70;font-size:14px}
</style></head><body>
<form method="POST" action="${BASE}/__login">
<h1>Coffee Island</h1>
<input name="code" type="password" inputmode="text" autocomplete="off" placeholder="Κωδικός" aria-label="Κωδικός" autofocus required>
<button type="submit">Είσοδος</button>
<div class="e">${error ? "Λάθος κωδικός" : ""}</div>
</form>
<footer>3DPrintCraft · Πάτρα</footer>
</body></html>`;
}

export async function onRequest(context) {
  const { request, env, next } = context;
  const url = new URL(request.url);
  const CODE = env[SECRET];
  const expected = await token(CODE || "");

  if (url.pathname === BASE + "/__login" && request.method === "POST") {
    const form = await request.formData();
    const given = await token(String(form.get("code") || "").trim());
    if (CODE && given === expected) {
      return new Response(null, {
        status: 303,
        headers: {
          Location: BASE + "/",
          "Set-Cookie": `${COOKIE}=${expected}; Path=${BASE}; HttpOnly; Secure; SameSite=Lax; Max-Age=2592000`,
        },
      });
    }
    return new Response(loginPage(true), { status: 401, headers: { "Content-Type": "text/html; charset=utf-8" } });
  }

  const cookies = request.headers.get("Cookie") || "";
  const ok = CODE && cookies.split(/;\s*/).includes(`${COOKIE}=${expected}`);
  if (ok) return next();

  return new Response(loginPage(false), {
    status: 401,
    headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" },
  });
}
