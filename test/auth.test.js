const assert = require("node:assert/strict");
const { before, after, test } = require("node:test");
const express = require("express");
const jwt = require("jsonwebtoken");
const crearRutas = require("../src/routes/auth.routes");
const { hashContrasena, verificarContrasena } = require("../src/lib/password");

const secret = "test-only-jwt-secret-at-least-32-bytes";
const previousSecret = process.env.JWT_SECRET;
const usuarios = [];
const db = {
  usuario: {
    async create({ data, select }) {
      if (usuarios.some((u) => u.correo === data.correo)) {
        throw Object.assign(new Error("duplicate"), { code: "P2002" });
      }
      const usuario = { id: usuarios.length + 1, ...data };
      usuarios.push(usuario);
      return Object.fromEntries(Object.keys(select).map((key) => [key, usuario[key]]));
    },
    async findUnique({ where, select }) {
      const usuario = usuarios.find((u) => where.id !== undefined ? u.id === where.id : u.correo === where.correo);
      if (!usuario) return null;
      return select ? Object.fromEntries(Object.keys(select).map((key) => [key, usuario[key]])) : usuario;
    },
  },
};

let server;
let base;
before(async () => {
  process.env.JWT_SECRET = secret;
  const app = express();
  app.use(express.json());
  app.use("/api/auth", crearRutas(db));
  app.use((error, req, res, next) => res.status(500).json({ error: "Error interno" }));
  server = app.listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  base = `http://127.0.0.1:${server.address().port}/api/auth`;
});
after(async () => {
  if (previousSecret === undefined) delete process.env.JWT_SECRET;
  else process.env.JWT_SECRET = previousSecret;
  await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
});

function request(path, method, data, token) {
  return fetch(base + path, {
    method,
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(data !== undefined ? { "Content-Type": "application/json" } : {}),
    },
    ...(data !== undefined ? { body: JSON.stringify(data) } : {}),
  });
}

test("registro público valida datos, protege el rol y almacena el hash existente", async () => {
  const invalido = await request("/register", "POST", { nombre: "A", correo: "incorrecto", contrasena: "123" });
  assert.equal(invalido.status, 400);
  assert.equal(usuarios.length, 0);

  const datos = { nombre: "Ana Torres", correo: "ANA@correo.com", contrasena: "ClaveSegura123", rol: "admin" };
  const response = await request("/register", "POST", datos);
  assert.equal(response.status, 201);
  assert.deepEqual(await response.json(), { id: 1, nombre: "Ana Torres", correo: "ana@correo.com", rol: "cliente" });
  assert.match(usuarios[0].contrasenaHash, /^\$2[aby]\$/);
  assert.equal(await verificarContrasena(datos.contrasena, usuarios[0].contrasenaHash), true);
  assert.equal((await request("/register", "POST", datos)).status, 409);
  assert.equal((await request("/login", "POST", { correo: datos.correo, contrasena: datos.contrasena })).status, 200);
});

test("login usa los usuarios existentes y perfil acepta solo JWT válido", async () => {
  usuarios.push({ id: 2, nombre: "Usuario previo", correo: "previo@correo.com", rol: "admin", contrasenaHash: await hashContrasena("ClavePrevia123") });
  assert.equal((await request("/login", "POST", { correo: "previo@correo.com", contrasena: "incorrecta" })).status, 401);
  assert.equal((await request("/login", "POST", { correo: "nadie@correo.com", contrasena: "incorrecta" })).status, 401);
  const login = await request("/login", "POST", { correo: "PREVIO@correo.com", contrasena: "ClavePrevia123" });
  assert.equal(login.status, 200);
  const { token } = await login.json();
  const perfil = await request("/perfil", "GET", undefined, token);
  assert.equal(perfil.status, 200);
  assert.deepEqual(await perfil.json(), { id: 2, nombre: "Usuario previo", correo: "previo@correo.com", rol: "admin" });
  assert.equal((await request("/perfil", "GET")).status, 401);
  assert.equal((await request("/perfil", "GET", undefined, "token-invalido")).status, 401);
  assert.equal((await request("/perfil", "GET", undefined, jwt.sign({}, "other-secret", { subject: "1" }))).status, 401);
  assert.equal((await request("/perfil", "GET", undefined, jwt.sign({}, secret, { subject: "1", expiresIn: -1 }))).status, 401);
  assert.equal((await request("/perfil", "GET", undefined, jwt.sign({}, secret, { subject: "999" }))).status, 401);
  assert.equal((await request("/perfil", "GET", undefined, jwt.sign({}, secret, { subject: "1e2" }))).status, 401);
});

test("login y perfil rechazan configuración JWT ausente o débil", async () => {
  for (const value of ["", "corta"]) {
    process.env.JWT_SECRET = value;
    assert.equal((await request("/login", "POST", { correo: "ana@correo.com", contrasena: "ClaveSegura123" })).status, 503);
    assert.equal((await request("/perfil", "GET", undefined, "token")).status, 503);
  }
  process.env.JWT_SECRET = secret;
});
