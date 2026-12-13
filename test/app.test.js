const assert = require("node:assert/strict");
const { after, before, test } = require("node:test");
const app = require("../index");
const openapi = require("../openapi");
const openapiJson = require("../openapi.json");

let server;
let baseUrl;

before(async () => {
  server = app.listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  await new Promise((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()));
  });
});

test("root redirects to Swagger docs", async () => {
  const response = await fetch(baseUrl, { redirect: "manual" });

  assert.equal(response.status, 302);
  assert.equal(response.headers.get("location"), "/api-docs");
});

test("health check returns status for Render", async () => {
  const response = await fetch(`${baseUrl}/health`);
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { status: "ok" });
});

test("greeting endpoint returns the documented example", async () => {
  const response = await fetch(`${baseUrl}/api/saludo`);

  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { mensaje: "Hola desde mi API" });
  assert.deepEqual(
    openapi.paths["/api/saludo"].get.responses["200"].content["application/json"].example,
    { mensaje: "Hola desde mi API" },
  );
});

test("personal information endpoint returns expected fields", async () => {
  const response = await fetch(`${baseUrl}/api/yo`);

  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), {
    nombre: "FREDI",
    carrera: "Ingeniero de software",
  });
});

test("age endpoint accepts a valid birth year", async () => {
  const response = await fetch(`${baseUrl}/api/edad/2000`);
  const currentYear = new Date().getFullYear();

  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), {
    anioNacimiento: 2000,
    edad: currentYear - 2000,
    aproximada: true,
  });
});

test("age endpoint rejects invalid years", async () => {
  const response = await fetch(`${baseUrl}/api/edad/1800`);

  assert.equal(response.status, 400);
  assert.match((await response.json()).error, /1900/);
});

test("product routes are mounted on the app and require authorization for writes", async () => {
  const previous = process.env.PRODUCTOS_ADMIN_TOKEN;
  process.env.PRODUCTOS_ADMIN_TOKEN = "test-only-token";
  try {
    const invalidId = await fetch(`${baseUrl}/api/productos/invalido`);
    const unauthorized = await fetch(`${baseUrl}/api/productos`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "{}",
    });

    assert.equal(invalidId.status, 400);
    assert.equal(unauthorized.status, 401);
  } finally {
    if (previous === undefined) delete process.env.PRODUCTOS_ADMIN_TOKEN;
    else process.env.PRODUCTOS_ADMIN_TOKEN = previous;
  }
});

test("auth routes are mounted on the app", async () => {
  const response = await fetch(`${baseUrl}/api/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: "{}",
  });
  assert.equal(response.status, 400);
});

test("Swagger JSON export stays in sync and routes are unique", () => {
  assert.deepEqual(openapiJson, openapi);

  const paths = Object.keys(openapi.paths);
  assert.equal(new Set(paths).size, paths.length);
  assert.deepEqual(paths.sort(), [
    "/api/auth/login",
    "/api/auth/perfil",
    "/api/auth/register",
    "/api/carrito",
    "/api/carrito/{id}",
    "/api/categorias",
    "/api/categorias/{id}",
    "/api/detalles-recepcion",
    "/api/detalles-recepcion/{id}",
    "/api/detalles-venta",
    "/api/detalles-venta/{id}",
    "/api/edad/{anio}",
    "/api/envios",
    "/api/envios/{id}",
    "/api/productos",
    "/api/productos/{id}",
    "/api/recepciones",
    "/api/recepciones/{id}",
    "/api/saludo",
    "/api/usuarios",
    "/api/usuarios/{id}",
    "/api/ventas",
    "/api/ventas/{id}",
    "/api/yo",
    "/health",
  ]);

  assert.deepEqual(openapi.paths["/api/productos"].post.security, [{ usuarioToken: [] }]);
  assert.deepEqual(openapi.paths["/api/productos/{id}"].put.security, [{ adminToken: [] }]);
  assert.deepEqual(openapi.paths["/api/productos/{id}"].patch.security, [{ adminToken: [] }]);
  assert.deepEqual(openapi.paths["/api/productos/{id}"].delete.security, [{ adminToken: [] }]);
});
