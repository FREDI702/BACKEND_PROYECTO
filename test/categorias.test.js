const assert = require("node:assert/strict");
const { after, before, test } = require("node:test");
const express = require("express");
const jwt = require("jsonwebtoken");
const crearRutas = require("../src/routes/categorias.routes");

const secret = "test-only-jwt-secret-at-least-32-bytes";
const previousSecret = process.env.JWT_SECRET;
const admin = jwt.sign({ rol: "admin" }, secret, { subject: "1" });
const cliente = jwt.sign({ rol: "cliente" }, secret, { subject: "2" });
const categoria = { id: 1, nombre: "Audio", productos: [{ id: 3, nombre: "Parlante", categoriaId: 1 }] };
const db = { categoria: {
  findMany: async (args) => { assert.equal(args.include.productos, true); return [categoria]; },
  findUnique: async (args) => args.where.id === 1 ? categoria : null,
  create: async ({ data }) => ({ id: 2, ...data }),
  update: async ({ where, data }) => { if (where.id !== 1) throw Object.assign(new Error(), { code: "P2025" }); return { ...categoria, ...data }; },
  delete: async ({ where }) => { if (where.id !== 1) throw Object.assign(new Error(), { code: "P2025" }); throw Object.assign(new Error(), { code: "P2003" }); },
} };
let server;
let base;

before(async () => {
  process.env.JWT_SECRET = secret;
  const app = express();
  app.use(express.json());
  app.use("/api/categorias", crearRutas(db));
  server = app.listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  base = `http://127.0.0.1:${server.address().port}/api/categorias`;
});

after(async () => {
  if (previousSecret === undefined) delete process.env.JWT_SECRET;
  else process.env.JWT_SECRET = previousSecret;
  await new Promise((resolve) => server.close(resolve));
});

const call = (path, method, token, body) => fetch(base + path, {
  method,
  headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}), ...(body ? { "Content-Type": "application/json" } : {}) },
  ...(body ? { body: JSON.stringify(body) } : {}),
});

test("categorías muestran productos relacionados e imponen rol admin al escribir", async () => {
  const response = await call("/1", "GET");
  assert.equal((await response.json()).productos[0].id, 3);
  assert.equal((await call("/999", "GET")).status, 404);
  assert.equal((await call("", "POST", cliente, { nombre: "Ropa" })).status, 403);
  assert.equal((await call("", "POST", admin, { nombre: "Ropa" })).status, 201);
  assert.equal((await call("/1", "DELETE", admin)).status, 409);
});
