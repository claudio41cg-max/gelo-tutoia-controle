const { json, setSession, verifyCredentials } = require("../_lib");

module.exports = function handler(req, res) {
  if (req.method !== "POST") return json(res, 405, { ok: false, error: "Método não permitido." });
  const username = String(req.body?.username || "");
  const password = String(req.body?.password || "");
  const configured = !!(process.env.FILTERED_APP_USERS_JSON || (process.env.FILTERED_APP_USERNAME && process.env.FILTERED_APP_PASSWORD_HASH));
  if (!configured || !process.env.FILTERED_SESSION_SECRET) {
    return json(res, 503, { ok: false, error: "Acesso do Filtrado ainda não foi configurado pelo administrador." });
  }
  if (!verifyCredentials(username, password)) {
    return json(res, 401, { ok: false, error: "Usuário ou senha incorretos." });
  }
  try {
    setSession(res);
    return json(res, 200, { ok: true });
  } catch (error) {
    return json(res, 503, { ok: false, error: error.message });
  }
};
