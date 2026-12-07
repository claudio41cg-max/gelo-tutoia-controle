const { json, requireAuth } = require("../_lib");

module.exports = function handler(req, res) {
  if (req.method !== "GET") return json(res, 405, { ok: false, error: "Método não permitido." });
  if (!requireAuth(req, res)) return;
  return json(res, 200, { ok: true, authenticated: true, app: "Gelo Tutóia Filtrado" });
};
