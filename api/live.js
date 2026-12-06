import { redis, pairs, isAdmin, ID, fail } from "./_lib.js";

// Admin only: GET all participants' progress; DELETE clears data.
export default async function handler(req, res) {
  if (!isAdmin(req)) return fail(res, 401, "Kirish kerak");
  try {
    if (req.method === "GET") {
      res.setHeader("Cache-Control", "no-store");
      return res.status(200).json({ items: pairs(await redis("HGETALL", "live")), now: Date.now() });
    }
    if (req.method === "DELETE") {
      const id = String(req.query.id || "");
      if (id) {
        if (!ID.test(id)) return fail(res, 400, "Noto'g'ri id");
        await redis("HDEL", "live", id);
      } else {
        const keys = (await redis("KEYS", "res:*")) || [];
        await redis("DEL", "live", ...keys);
      }
      return res.status(200).json({ ok: true });
    }
    fail(res, 405, "GET yoki DELETE");
  } catch (e) {
    fail(res, 500, e.message);
  }
}
