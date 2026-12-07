const { json, requireAuth, backendRequest, getAllSales, validateSale } = require("../_lib");

function extractId(data) {
  return data?.sale?.id || data?.id || data?.data?.id || data?.sale_id || null;
}

module.exports = async function handler(req, res) {
  if (!requireAuth(req, res)) return;
  const id = String(req.params?.id || req.query?.id || "");
  if (!id) return json(res, 400, { ok: false, error: "Identificador da venda ausente." });
  try {
    const rows = await getAllSales();
    const current = rows.find(x => String(x.id) === id && x.product_type === "filt" && x.status !== "deleted");
    if (!current) return json(res, 404, { ok: false, error: "Venda filtrada não encontrada." });

    if (req.method === "DELETE") {
      const { response, data } = await backendRequest("/sales/" + encodeURIComponent(id), "DELETE");
      return json(res, response.status, data);
    }

    if (req.method === "PATCH" || req.method === "PUT") {
      const corrected = validateSale(req.body || {});
      const patch = await backendRequest("/sales/" + encodeURIComponent(id), "PATCH", corrected);
      if (patch.response.ok) return json(res, patch.response.status, patch.data);
      if (![404, 405, 501].includes(patch.response.status)) {
        return json(res, patch.response.status, patch.data);
      }

      // Compatibilidade com o backend atual: substitui a venda por uma nova linha.
      // A antiga só é excluída depois que a nova foi confirmada.
      const beforeIds = new Set(rows.map(x => String(x.id)));
      const created = await backendRequest("/sales", "POST", corrected);
      if (!created.response.ok) return json(res, created.response.status, created.data);

      let newId = extractId(created.data);
      if (!newId) {
        const after = await getAllSales();
        const candidate = after
          .filter(x => x.product_type === "filt" && x.status !== "deleted" && !beforeIds.has(String(x.id)))
          .sort((a, b) => Number(b.created_ms || b.sold_ms || 0) - Number(a.created_ms || a.sold_ms || 0))[0];
        newId = candidate?.id || null;
      }
      if (!newId) return json(res, 502, { ok: false, error: "A venda corrigida foi criada, mas o servidor não retornou seu identificador. A venda anterior foi preservada; confira o histórico antes de repetir." });

      const removed = await backendRequest("/sales/" + encodeURIComponent(id), "DELETE");
      if (!removed.response.ok) {
        await backendRequest("/sales/" + encodeURIComponent(newId), "DELETE").catch(() => null);
        return json(res, 502, { ok: false, error: "Não foi possível concluir a correção. A operação de substituição foi revertida quando possível; atualize a lista antes de tentar novamente." });
      }
      return json(res, 200, { ok: true, corrected: true, sale_id: newId });
    }

    return json(res, 405, { ok: false, error: "Método não permitido." });
  } catch (error) {
    return json(res, 500, { ok: false, error: error.message || "Erro ao processar a venda." });
  }
};
