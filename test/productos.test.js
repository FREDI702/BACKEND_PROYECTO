const assert = require("node:assert/strict");
const { before, after, test } = require("node:test");
const express = require("express");
const jwt = require("jsonwebtoken");
const createRouter = require("../src/routes/productos.routes");
const validarProducto = require("../validar");

const calls = [];
const product = { id: 1, nombre: "Ejemplo", precio: "159.90", stock: 12, fecha: new Date("2026-12-03T15:00:00Z") };
const db = {
  producto: {
    findMany: async (args) => { calls.push(["findMany", args]); return args.skip > 0 ? [] : [{ ...product, categoria: null }]; },
    count: async (args) => { calls.push(["count", args]); return 1; },
    findUnique: async (args) => { calls.push(["findUnique", args]); return args.where.id === 1 ? product : null; },
    create: async (args) => {
      calls.push(["create", args]);
      if (args.data.categoriaId === 2147483647) throw Object.assign(new Error("foreign key"), { code: "P2003" });
      return { id: 2, ...args.data };
    },
    update: async (args) => {
      calls.push(["update", args]);
      if (args.where.id !== 1) throw Object.assign(new Error("not found"), { code: "P2025" });
      if (args.data.categoriaId === 2147483647) throw Object.assign(new Error("foreign key"), { code: "P2003" });
      return { ...product, ...args.data };
    },
    delete: async (args) => {
      calls.push(["delete", args]);
      if (args.where.id === 1) throw Object.assign(new Error("referenced"), { code: "P2003" });
      if (args.where.id === 3) throw Object.assign(new Error("not found"), { code: "P2025" });
      return product;
    },
  },
  $transaction: (operations) => Promise.all(operations),
};

let server;
let base;
const previousSecret = process.env.JWT_SECRET;
const secret = "test-only-jwt-secret-at-least-32-bytes";
const adminToken = jwt.sign({ rol: "admin" }, secret, { subject: "1" });
const userToken = jwt.sign({ rol: "cliente" }, secret, { subject: "2" });

before(async () => {
  process.env.JWT_SECRET = secret;
  const app = express();
  app.use(express.json());
  app.use("/api/productos", createRouter(db));
  server = app.listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  base = `http://127.0.0.1:${server.address().port}/api/productos`;
});

after(async () => {
  if (previousSecret === undefined) delete process.env.JWT_SECRET;
  else process.env.JWT_SECRET = previousSecret;
  await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
});

function request(path, method, data, token = adminToken) {
  return fetch(base + path, {
    method,
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(data !== undefined ? { "Content-Type": "application/json" } : {}),
    },
    ...(data !== undefined ? { body: JSON.stringify(data) } : {}),
  });
}

test("validar.js valida productos con el middleware compartido", () => {
  const req = { body: { nombre: "Perfume", precio: 50, fecha: "2026-12-03" } };
  let continuado = false;
  validarProducto(req, {}, () => { continuado = true; });
  assert.equal(continuado, true);
  assert.equal(req.body.stock, 0);
  assert.ok(req.body.fecha instanceof Date);

  const invalido = { body: { nombre: "", precio: -1, fecha: "2026-12-03" } };
  let status;
  let respuesta;
  const res = {
    status(code) { status = code; return this; },
    json(body) { respuesta = body; },
  };
  validarProducto(invalido, res, () => assert.fail("No debe aceptar datos inválidos"));
  assert.equal(status, 400);
  assert.equal(respuesta.error, "Datos inválidos");
});

test("listar y obtener productos, validar ID y responder 404", async () => {
  const listado = await (await request("", "GET")).json();
  assert.equal(listado.data[0].id, 1);
  assert.equal(listado.meta.total, 1);
  assert.equal(calls.findLast((c) => c[0] === "findMany")[1].include.categoria, true);
  assert.equal((await request("/1", "GET")).status, 200);
  assert.equal((await request("/2", "GET")).status, 404);
  assert.equal((await request("/1e2", "GET")).status, 400);
});

test("el listado combina filtros y limita páginas inválidas", async () => {
  assert.equal((await request("?page=2&limit=5&categoriaId=3&nombre=polo", "GET")).status, 200);
  const args = calls.findLast((c) => c[0] === "findMany")[1];
  assert.equal(args.skip, 5);
  assert.equal(args.take, 5);
  assert.deepEqual(args.where, { categoriaId: 3, nombre: { contains: "polo", mode: "insensitive" } });
  for (const query of ["?page=0", "?limit=51", "?categoriaId=no", "?nombre=%20%20"]) {
    assert.equal((await request(query, "GET")).status, 400, query);
  }
});

test("una página posterior al total responde 200 con data vacía y meta", async () => {
  const response = await request("?page=9999&limit=5", "GET");
  assert.equal(response.status, 200);
  const body = await response.json();
  assert.deepEqual(body.data, []);
  assert.deepEqual(body.meta, { page: 9999, limit: 5, total: 1, totalPages: 1 });
});

test("las escrituras requieren configuración y token correcto", async () => {
  delete process.env.JWT_SECRET;
  assert.equal((await request("", "POST", {})).status, 503);
  process.env.JWT_SECRET = secret;
  assert.equal((await request("", "POST", {}, "")).status, 401);
  assert.equal((await request("", "POST", {}, "incorrecto")).status, 401);
  assert.equal((await request("/1", "DELETE", undefined, userToken)).status, 403);
});

test("PUT, PATCH y DELETE de productos: 401 sin token, 403 cliente, admin permitido", async () => {
  const methods = ["PUT", "PATCH", "DELETE"];
  const putData = { nombre: "Producto actualizado", precio: 159.9, stock: 12, fecha: "2026-12-03" };
  for (const method of methods) {
    const data = method === "PUT" ? putData : method === "PATCH" ? { stock: 7 } : undefined;
    assert.equal((await request("/1", method, data, "")).status, 401, `${method} sin token`);
    assert.equal((await request("/1", method, data, userToken)).status, 403, `${method} como cliente`);
  }
  assert.equal((await request("/1", "PUT", putData, adminToken)).status, 200);
  assert.equal((await request("/1", "PATCH", { stock: 7 }, adminToken)).status, 200);
  assert.equal((await request("/2", "DELETE", undefined, adminToken)).status, 204);
});

test("crear convierte la fecha, aplica stock 0 por defecto y devuelve 201", async () => {
  const response = await request("", "POST", {
    nombre: "Parlante JBL Go 3", precio: 159.9, fecha: "2026-12-03T10:00:00-05:00", createdAt: "2020-01-01",
  });
  assert.equal(response.status, 201);
  const data = calls.at(-1)[1].data;
  assert.deepEqual(Object.keys(data).sort(), ["fecha", "nombre", "precio", "stock"]);
  assert.equal(data.stock, 0);
  assert.equal(data.fecha.toISOString(), "2026-12-03T15:00:00.000Z");
  assert.equal((await response.json()).precio, 159.9);
  assert.equal((await request("", "POST", { nombre: "Mouse", precio: 10, fecha: "2026-12-03T10:00:00" })).status, 201);
  assert.equal((await request("", "POST", { nombre: "Mouse", precio: 10, fecha: "2026-12-03" })).status, 201);
});

test("una categoría relacionada inexistente responde 400", async () => {
  const response = await request("", "POST", {
    nombre: "Producto con categoría inexistente",
    precio: 45.5,
    stock: 1,
    fecha: "2026-12-11T10:00:00-05:00",
    categoriaId: 2147483647,
  });
  assert.equal(response.status, 400);
  assert.deepEqual(await response.json(), { error: "La relación indicada no existe." });
});

test("rechaza datos inválidos con 400 y detalles antes de escribir", async () => {
  for (const data of [
    { nombre: "", precio: -50, stock: 3, fecha: "2026-12-03" },
    { nombre: "Mouse", precio: "barato" },
    { nombre: "Mouse", precio: 10, fecha: null },
    { nombre: "Mouse", precio: 10, fecha: 0 },
    { nombre: "Mouse", precio: 10, fecha: "2026-02-31T10:00:00Z" },
    { nombre: "Mouse", precio: 10, fecha: "2026-12-03", stock: -1 },
    { nombre: "Mouse", precio: 1.999, fecha: "2026-12-03" },
    { nombre: "Mouse", fecha: "2026-12-03" },
  ]) {
    const count = calls.length;
    const response = await request("", "POST", data);
    assert.equal(response.status, 400);
    const body = await response.json();
    assert.equal(body.error, "Datos inválidos");
    assert.ok(body.detalles.length > 0 && body.detalles[0].campo !== undefined);
    assert.equal(calls.length, count);
  }
  const count = calls.length;
  assert.equal((await request("", "POST", [])).status, 400);
  assert.equal(calls.length, count);
});

test("PUT reemplaza datos editables y PATCH modifica solo los campos enviados", async () => {
  assert.equal((await request("/1", "PUT", { stock: 3 })).status, 400);
  const count = calls.length;
  assert.equal((await request("/1", "PUT", {
    nombre: "Nuevo", precio: 3.5, fecha: "2026-12-03",
  })).status, 400);
  assert.equal(calls.length, count);
  assert.equal((await request("/1", "PUT", {
    nombre: "Nuevo", precio: 3.5, stock: 3, fecha: "2026-12-03T15:00:00Z",
  })).status, 200);
  assert.equal(calls.at(-1)[1].data.marca, null);
  assert.equal(Object.hasOwn(calls.at(-1)[1].data, "vendidos"), false);
  assert.equal((await request("/1", "PATCH", { stock: 7 })).status, 200);
  assert.deepEqual(calls.at(-1)[1].data, { stock: 7 });
  assert.equal((await request("/1", "PATCH", { nombre: "Otro" })).status, 200);
  assert.deepEqual(calls.at(-1)[1].data, { nombre: "Otro" });
  assert.equal((await request("/1", "PATCH", {})).status, 400);
  assert.equal((await request("/1", "PATCH", { precio: -1 })).status, 400);
  assert.equal((await request("/2", "PATCH", { stock: 7 })).status, 404);
  assert.equal((await request("/99", "PUT", {
    nombre: "Nuevo", precio: 3.5, stock: 3, fecha: "2026-12-03T15:00:00Z",
  })).status, 404);
});
test("los ejemplos PUT de productos incluyen stock y son válidos", () => {
  const { productoPutSchema } = require("../src/schemas/producto.schema");
  const put = require("../openapi").paths["/api/productos/{id}"].put;
  const ejemplos = Object.values(put.requestBody.content["application/json"].examples);
  assert.equal(ejemplos.length, 5);
  for (const { value } of ejemplos) {
    assert.ok(Object.hasOwn(value, "stock"));
    assert.ok(productoPutSchema.safeParse(value).success);
  }
});
test("DELETE respeta registros asociados y detecta productos inexistentes", async () => {
  assert.equal((await request("/1", "DELETE")).status, 409);
  assert.equal((await request("/3", "DELETE")).status, 404);
  assert.equal((await request("/2", "DELETE")).status, 204);
});
