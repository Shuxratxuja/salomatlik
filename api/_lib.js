import crypto from "node:crypto";

// Upstash Redis REST (Vercel Marketplace "Upstash for Redis" sets KV_* names)
const URL_ = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;

export async function redis(...cmd) {
  if (!URL_ || !TOKEN) throw new Error("Redis sozlanmagan: KV_REST_API_URL va KV_REST_API_TOKEN kerak");
  const r = await fetch(URL_, {
    method: "POST",
    headers: { Authorization: `Bearer ${TOKEN}`, "Content-Type": "application/json" },
    body: JSON.stringify(cmd),
  });
  const j = await r.json();
  if (!r.ok || j.error) throw new Error(j.error || `Redis xatosi ${r.status}`);
  return j.result;
}

// HGETALL returns a flat [field, value, field, value, ...] array
export function pairs(arr) {
  const out = [];
  for (let i = 0; arr && i < arr.length; i += 2) {
    try { out.push({ id: arr[i], ...JSON.parse(arr[i + 1]) }); } catch {}
  }
  return out;
}

export const RANGE = /^\d{1,3}-\d{1,3}$/;
export const ID = /^[A-Za-z0-9-]{8,64}$/;
export const str = (v, max) => String(v ?? "").slice(0, max);
export const int = (v, max) => Math.max(0, Math.min(max, Math.floor(Number(v) || 0)));

// ---- admin auth: signed token, no passwords stored in the browser ----
const secret = () => {
  const p = process.env.ADMIN_PASSWORD;
  if (!p) throw new Error("ADMIN_PASSWORD sozlanmagan");
  return crypto.createHash("sha256").update("quiz-admin:" + (process.env.ADMIN_LOGIN || "admin") + ":" + p).digest();
};
const sign = (data) => crypto.createHmac("sha256", secret()).update(data).digest("base64url");

const same = (a, b) => {
  const x = Buffer.from(String(a)), y = Buffer.from(String(b));
  return x.length === y.length && crypto.timingSafeEqual(x, y);
};

export function checkLogin(login, password) {
  const L = process.env.ADMIN_LOGIN || "admin", P = process.env.ADMIN_PASSWORD;
  if (!P) return false;
  return same(login, L) & same(password, P) ? true : false;
}

export function makeToken(hours = 12) {
  const exp = String(Date.now() + hours * 3600e3);
  return exp + "." + sign(exp);
}

export function isAdmin(req) {
  const h = req.headers.authorization || "";
  const t = h.startsWith("Bearer ") ? h.slice(7) : "";
  const [exp, sig] = t.split(".");
  if (!exp || !sig || Number(exp) < Date.now()) return false;
  try { return same(sig, sign(exp)); } catch { return false; }
}

export function fail(res, code, msg) {
  res.status(code).json({ error: msg });
}
