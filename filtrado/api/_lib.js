const crypto = require("crypto");

const COOKIE = "gelo_filtrado_session";
const SESSION_SECONDS = 60 * 60 * 12;

function json(res, status, payload) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(payload));
}

function getCookie(req, name) {
  const raw = req.headers.cookie || "";
  for (const part of raw.split(";")) {
    const [key, ...value] = part.trim().split("=");
    if (key === name) return decodeURIComponent(value.join("="));
  }
  return "";
}

function signature(value) {
  const secret = process.env.FILTERED_SESSION_SECRET || "";
  if (secret.length < 32) throw new Error("FILTERED_SESSION_SECRET precisa ter pelo menos 32 caracteres.");
  return crypto.createHmac("sha256", secret).update(value).digest("hex");
}

function authenticated(req) {
  try {
    const token = getCookie(req, COOKIE);
    const [expires, sig] = token.split(".");
    if (!expires || !sig || Number(expires) < Math.floor(Date.now() / 1000)) return false;
    const expected = Buffer.from(signature(expires), "hex");
    const actual = Buffer.from(sig, "hex");
    return expected.length === actual.length && crypto.timingSafeEqual(expected, actual);
  } catch {
    return false;
  }
}

function requireAuth(req, res) {
  if (authenticated(req)) return true;
  json(res, 401, { ok: false, error: "Sessão encerrada. Entre novamente." });
  return false;
}

function setSession(res) {
  const expires = String(Math.floor(Date.now() / 1000) + SESSION_SECONDS);
  const token = expires + "." + signature(expires);
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  res.setHeader("Set-Cookie", COOKIE + "=" + encodeURIComponent(token) + "; HttpOnly; SameSite=Strict; Path=/; Max-Age=" + SESSION_SECONDS + secure);
}

function clearSession(res) {
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  res.setHeader("Set-Cookie", COOKIE + "=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0" + secure);
}

function safeEqual(a, b) {
  const x = Buffer.from(String(a));
  const y = Buffer.from(String(b));
  return x.length === y.length && crypto.timingSafeEqual(x, y);
}

function verifyPasswordHash(password, stored) {
  const [salt, expectedHex] = String(stored || "").split(":");
  if (!salt || !expectedHex) return false;
  const actual = crypto.scryptSync(String(password), salt, 64);
  const expected = Buffer.from(expectedHex, "hex");
  return expected.length === actual.length && crypto.timingSafeEqual(expected, actual);
}

function verifyCredentials(username, password) {
  const rawUsers = process.env.FILTERED_APP_USERS_JSON || "";
  if (rawUsers) {
    try {
      const users = JSON.parse(rawUsers);
      if (!Array.isArray(users)) return false;
      const user = users.find(item => safeEqual(item.username || "", username));
      return !!user && verifyPasswordHash(password, user.passwordHash);
    } catch {
      return false;
    }
  }
  return safeEqual(username, process.env.FILTERED_APP_USERNAME || "") &&
    verifyPasswordHash(password, process.env.FILTERED_APP_PASSWORD_HASH || "");
}

async function backendRequest(path, method = "GET", body) {
  const base = String(process.env.GELO_BACKEND_URL || "").replace(/\/+$/, "");
  const token = String(process.env.GELO_CONTROL_TOKEN || "");
  if (!base || !token) throw new Error("Integração com o banco ainda não configurada no servidor do Filtrado.");
  const headers = { "x-control-token": token };
  if (body !== undefined) headers["content-type"] = "application/json";
  const response = await fetch(base + "/api/control-bridge" + path, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
    cache: "no-store"
  });
  const text = await response.text();
  let data;
  try { data = text ? JSON.parse(text) : {}; } catch { data = { raw: text }; }
  return { response, data };
}

async function getAllSales() {
  const { response, data } = await backendRequest("/sales");
  if (!response.ok) throw new Error(data.error || "Não foi possível consultar as vendas.");
  return Array.isArray(data.sales) ? data.sales : [];
}

function isFilteredSale(sale) {
  return sale && sale.product_type === "filt" && sale.status !== "deleted";
}

function validateSale(body) {
  const client = String(body.client || "").trim();
  const qty = Number(body.qty);
  const unitPrice = Number(body.unit_price);
  const payment = String(body.payment || "");
  const date = String(body.date || "");
  const time = String(body.time || "");
  if (!client) throw new Error("Informe o cliente.");
  if (!Number.isFinite(qty) || qty <= 0) throw new Error("Informe uma quantidade válida.");
  if (!Number.isFinite(unitPrice) || unitPrice <= 0) throw new Error("Informe um preço válido.");
  if (!["Dinheiro", "PIX", "Fiado"].includes(payment)) throw new Error("Forma de pagamento inválida.");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error("Data inválida.");
  if (!/^\d{2}:\d{2}$/.test(time)) throw new Error("Horário inválido.");
  return { client, product_type: "filt", qty, payment, unit_price: unitPrice, date, time };
}

module.exports = {
  json, requireAuth, setSession, clearSession, safeEqual, verifyCredentials,
  backendRequest, getAllSales, isFilteredSale, validateSale
};
