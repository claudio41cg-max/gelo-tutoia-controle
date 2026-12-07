const express = require("express");
const path = require("path");
const login = require("./api/auth/login");
const me = require("./api/auth/me");
const logout = require("./api/auth/logout");
const sales = require("./api/filtrado/sales");
const saleById = require("./api/filtrado/sales/[id]");

const app = express();
const PORT = process.env.PORT || 3000;
app.disable("x-powered-by");
app.use(express.json({ limit: "1mb" }));

app.post("/api/auth/login", login);
app.get("/api/auth/me", me);
app.post("/api/auth/logout", logout);

app.get("/api/filtrado/sales", sales);
app.post("/api/filtrado/sales", sales);
app.all("/api/filtrado/sales/:id", (req, res) => saleById(req, res));

app.use("/api", (req, res) => res.status(404).json({ ok: false, error: "Rota não encontrada." }));

app.get("/health", (req, res) => res.status(200).json({ ok: true, app: "gelo-tutoia-filtrado" }));
app.get("/", (req, res) => res.sendFile(path.join(__dirname, "index.html")));
app.get("/manifest.webmanifest", (req, res) => res.sendFile(path.join(__dirname, "manifest.webmanifest")));
app.get("/icon.svg", (req, res) => res.sendFile(path.join(__dirname, "icon.svg")));
app.get("/sw.js", (req, res) => {
  res.setHeader("Cache-Control", "no-cache, no-store, must-revalidate");
  res.setHeader("Service-Worker-Allowed", "/");
  res.sendFile(path.join(__dirname, "sw.js"));
});
app.use((req, res) => res.status(404).send("Não encontrado."));

app.listen(PORT, () => console.log("Gelo Tutóia Filtrado online na porta " + PORT));
