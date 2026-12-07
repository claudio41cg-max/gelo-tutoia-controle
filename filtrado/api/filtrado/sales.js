const { json, requireAuth, backendRequest, getAllSales, validateSale } = require("../_lib");

module.exports = async function handler(req, res) {
  if (!requireAuth(req, res)) return;
  try {
    if (req.method === "GET") {
      const rows = await getAllSales();
      return json(res, 200, { ok: true, sales: rows.filter(x => x.product_type === "filt" && x.status !== "deleted") });
    }
    if (req.method === "POST") {
      const sale = validateSale(req.body || {});
      const { response, data } = await backendRequest("/sales", "POST", sale);
      return json(res, response.status, data);
    }
    return json(res, 405, { ok: false, error: "Método não permitido." });
  } catch (error) {
    return json(res, 500, { ok: false, error: error.message || "Erro ao processar vendas." });
  }
};
