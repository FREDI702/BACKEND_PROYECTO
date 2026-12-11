const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const postmanDir = path.join(root, "postman");
fs.mkdirSync(postmanDir, { recursive: true });

const test = (name, assertions) => `pm.test(${JSON.stringify(name)}, function () { ${assertions} });`;
const json = "pm.response.json()";
const request = (name, method, url, { token, body, rawBody, tests = [], pre = [] } = {}) => ({
  name,
  event: [
    ...(pre.length ? [{ listen: "prerequest", script: { type: "text/javascript", exec: pre } }] : []),
    ...(tests.length ? [{ listen: "test", script: { type: "text/javascript", exec: tests } }] : []),
  ],
  request: {
    method,
    ...(token ? { auth: { type: "bearer", bearer: [{ key: "token", value: `{{${token}}}`, type: "string" }] } } : { auth: { type: "noauth" } }),
    ...(body !== undefined || rawBody !== undefined ? { header: [{ key: "Content-Type", value: "application/json" }], body: { mode: "raw", raw: rawBody ?? JSON.stringify(body, null, 2), options: { raw: { language: "json" } } } } : {}),
    url: `{{baseUrl}}${url}`,
  },
});

const auth = [
  request("Login admin", "POST", "/api/auth/login", {
    body: { correo: "{{correoAdmin}}", contrasena: "{{contrasenaAdmin}}" },
    tests: [`pm.environment.set("tokenAdmin", ${json}.token);`],
  }),
  request("Login usuario", "POST", "/api/auth/login", {
    body: { correo: "{{correoUsuario}}", contrasena: "{{contrasenaUsuario}}" },
    tests: [test("Login correcto guarda tokenUsuario", `pm.response.to.have.status(200); pm.environment.set("tokenUsuario", ${json}.token);`)],
  }),
  request("Login clave incorrecta", "POST", "/api/auth/login", {
    body: { correo: "{{correoUsuario}}", contrasena: "ClaveIncorrecta123" },
    tests: [test("Login incorrecto responde 401", "pm.response.to.have.status(401);")],
  }),
];

const productos = [
  request("Crear sin token", "POST", "/api/productos", {
    body: { nombre: "Producto sin token", precio: 9.9, fecha: "2026-12-10" },
    tests: [test("Crear sin token responde 401", "pm.response.to.have.status(401);")],
  }),
  request("Crear con datos inválidos", "POST", "/api/productos", {
    token: "tokenUsuario", body: { nombre: "", precio: -1, fecha: "2026-12-10" },
    tests: [test("Datos inválidos responden 400", "pm.response.to.have.status(400);")],
  }),
  request("Crear con categoría inexistente", "POST", "/api/productos", {
    token: "tokenUsuario",
    body: { nombre: "Producto relación inválida", precio: 12.5, stock: 1, fecha: "2026-12-11T10:00:00-05:00", categoriaId: 2147483647 },
    tests: [test("Relación inexistente responde 400", `pm.response.to.have.status(400); pm.expect(${json}.error).to.eql("La relación indicada no existe.");`)],
  }),
  request("Crear como usuario", "POST", "/api/productos", {
    token: "tokenUsuario", body: { nombre: "{{nombrePrueba}}", precio: 9.9, stock: 1, fecha: "2026-12-10" },
    pre: ["pm.environment.set('nombrePrueba', 'Producto Postman ' + Date.now());"],
    tests: [test("Usuario crea producto: 201", `pm.response.to.have.status(201); pm.environment.set("productoId", String(${json}.id));`)],
  }),
  request("PUT sin token: 401", "PUT", "/api/productos/{{productoId}}", {
    body: { nombre: "Producto actualizado", precio: 9.9, stock: 1, fecha: "2026-12-10" },
    tests: [test("PUT sin token responde 401", "pm.response.to.have.status(401);")],
  }),
  request("PATCH sin token: 401", "PATCH", "/api/productos/{{productoId}}", {
    body: { stock: 2 }, tests: [test("PATCH sin token responde 401", "pm.response.to.have.status(401);")],
  }),
  request("DELETE sin token: 401", "DELETE", "/api/productos/{{productoId}}", {
    tests: [test("DELETE sin token responde 401", "pm.response.to.have.status(401);")],
  }),
  request("PUT como cliente: 403", "PUT", "/api/productos/{{productoId}}", {
    token: "tokenUsuario", body: { nombre: "Producto actualizado", precio: 9.9, stock: 1, fecha: "2026-12-10" },
    tests: [test("PUT como cliente responde 403", "pm.response.to.have.status(403);")],
  }),
  request("PATCH como cliente: 403", "PATCH", "/api/productos/{{productoId}}", {
    token: "tokenUsuario", body: { stock: 2 }, tests: [test("PATCH como cliente responde 403", "pm.response.to.have.status(403);")],
  }),
  request("Borrar como usuario", "DELETE", "/api/productos/{{productoId}}", {
    token: "tokenUsuario", tests: [test("Usuario no puede borrar: 403", "pm.response.to.have.status(403);")],
  }),
  request("PUT como admin: 200", "PUT", "/api/productos/{{productoId}}", {
    token: "tokenAdmin", body: { nombre: "Producto actualizado", precio: 9.9, stock: 1, fecha: "2026-12-10" },
    tests: [test("PUT como admin responde 200", "pm.response.to.have.status(200);")],
  }),
  request("PATCH como admin: 200", "PATCH", "/api/productos/{{productoId}}", {
    token: "tokenAdmin", body: { stock: 2 }, tests: [test("PATCH como admin responde 200", "pm.response.to.have.status(200);")],
  }),
  request("Producto inexistente", "GET", "/api/productos/2147483647", {
    tests: [test("Producto inexistente responde 404", "pm.response.to.have.status(404);")],
  }),
  request("Listado paginado con categoría", "GET", "/api/productos?page=1&limit=5", {
    tests: [test("Lista paginada con relación y meta", `pm.response.to.have.status(200); const { data, meta } = ${json}; pm.expect(data).to.be.an("array"); pm.expect(data.length).to.be.at.most(5); pm.expect(meta).to.have.property("total"); data.forEach(p => pm.expect(p).to.have.property("categoria"));`)],
  }),
  request("Filtrar por categoría y nombre", "GET", "/api/productos?page=1&limit=5&categoriaId=1&nombre=auriculares", {
    tests: [test("Filtros responden con data y meta", `pm.response.to.have.status(200); const { data, meta } = ${json}; pm.expect(data).to.be.an("array"); pm.expect(meta.page).to.eql(1); pm.expect(meta.limit).to.eql(5); pm.expect(meta).to.have.property("total");`)],
  }),
  request("Página fuera de rango", "GET", "/api/productos?page=9999&limit=5", {
    tests: [test("Página inexistente devuelve arreglo vacío", `pm.response.to.have.status(200); const { data, meta } = ${json}; pm.expect(data).to.be.an("array").that.is.empty; pm.expect(meta.page).to.eql(9999); pm.expect(meta).to.have.property("total");`)],
  }),
  request("Borrar como admin", "DELETE", "/api/productos/{{productoId}}", {
    token: "tokenAdmin", tests: [test("Admin borra producto: 204", "pm.response.to.have.status(204);")],
  }),
];

const categorias = [
  request("Listar categorías con productos", "GET", "/api/categorias", {
    tests: [test("Lista categorías", `pm.response.to.have.status(200); pm.expect(${json}).to.be.an("array");`)],
  }),
  request("Crear categoría", "POST", "/api/categorias", {
    token: "tokenAdmin", body: { nombre: "{{nombreCategoria}}" },
    pre: ["pm.environment.set('nombreCategoria', 'Postman ' + Date.now());"],
    tests: [test("Crea categoría: 201", `pm.response.to.have.status(201); pm.environment.set("categoriaId", String(${json}.id));`)],
  }),
  request("Obtener categoría con productos", "GET", "/api/categorias/{{categoriaId}}", {
    tests: [test("Incluye productos relacionados", `pm.response.to.have.status(200); pm.expect(${json}.productos).to.be.an("array");`)],
  }),
  request("Actualizar categoría", "PUT", "/api/categorias/{{categoriaId}}", {
    token: "tokenAdmin", body: { nombre: "{{nombreCategoriaActualizada}}" },
    pre: ["pm.environment.set('nombreCategoriaActualizada', 'Editada ' + Date.now());"],
    tests: [test("Actualiza categoría: 200", "pm.response.to.have.status(200);")],
  }),
  request("Eliminar categoría", "DELETE", "/api/categorias/{{categoriaId}}", {
    token: "tokenAdmin", tests: [test("Elimina categoría: 204", "pm.response.to.have.status(204);")],
  }),
];

const collection = {
  info: { name: "Proyecto Final API", description: "Pruebas de autenticación, roles, productos paginados y relación con categorías.", schema: "https://schema.getpostman.com/json/collection/v2.1.0/collection.json" },
  item: [{ name: "Auth", item: auth }, { name: "Categorías", item: categorias }, { name: "Productos", item: productos }],
};
fs.writeFileSync(path.join(postmanDir, "Proyecto_Final_API.postman_collection.json"), JSON.stringify(collection, null, 2) + "\n");

for (const [name, baseUrl] of [["Local", "http://localhost:3000"], ["Render", "https://tu-api.onrender.com"]]) {
  const values = { baseUrl, correoUsuario: "", contrasenaUsuario: "", correoAdmin: "", contrasenaAdmin: "", tokenUsuario: "", tokenAdmin: "", productoId: "", categoriaId: "", nombreCategoria: "", nombreCategoriaActualizada: "" };
  fs.writeFileSync(path.join(postmanDir, `${name}.postman_environment.json`), JSON.stringify({ name: `Proyecto Final API - ${name}`, values: Object.entries(values).map(([key, value]) => ({ key, value, enabled: true, type: "default" })), _postman_variable_scope: "environment", _postman_exported_using: "Postman/11" }, null, 2) + "\n");
}

const demoCollection = {
  info: { name: "Demo local - Categoría y productos", description: "Genera datos ficticios y verifica que GET /api/categorias/:id incluya productos relacionados. Las filas quedan en la base seleccionada hasta que se eliminen.", schema: "https://schema.getpostman.com/json/collection/v2.1.0/collection.json" },
  item: [{
    name: "Prueba de relación 1:N",
    item: [
      request("Login admin", "POST", "/api/auth/login", {
        body: { correo: "{{correoAdmin}}", contrasena: "{{contrasenaAdmin}}" },
        tests: [test("Admin inicia sesión", `pm.response.to.have.status(200); pm.environment.set("tokenAdmin", ${json}.token);`)],
      }),
      request("Crear categoría demo", "POST", "/api/categorias", {
        token: "tokenAdmin", body: { nombre: "{{demoCategoryName}}" },
        pre: ["pm.environment.set('demoCategoryName', 'Demo local ' + Date.now());"],
        tests: [test("Categoría demo creada", `pm.response.to.have.status(201); pm.environment.set("demoCategoryId", String(${json}.id));`)],
      }),
      request("Crear producto demo relacionado", "POST", "/api/productos", {
        token: "tokenAdmin",
        rawBody: '{\n  "nombre": "{{demoProductName}}",\n  "marca": "Marca de prueba",\n  "categoriaId": {{demoCategoryId}},\n  "presentacion": "Unidad",\n  "precio": 45.5,\n  "stock": 4,\n  "fecha": "2026-12-10T12:00:00-05:00"\n}',
        pre: ["pm.environment.set('demoProductName', 'Auriculares demo ' + Date.now());"],
        tests: [test("Producto enlazado creado", `pm.response.to.have.status(201); pm.environment.set("demoProductId", String(${json}.id));`)],
      }),
      request("GET categoría con productos", "GET", "/api/categorias/{{demoCategoryId}}", {
        tests: [test("La categoría devuelve el producto relacionado", `pm.response.to.have.status(200); const c = ${json}; pm.expect(c.productos).to.be.an("array"); pm.expect(c.productos.some(p => String(p.id) === pm.environment.get("demoProductId"))).to.eql(true);`)],
      }),
      request("GET lista de categorías", "GET", "/api/categorias", {
        tests: [test("Lista de categorías responde 200", `pm.response.to.have.status(200); pm.expect(${json}).to.be.an("array");`)],
      }),
    ],
  }],
};
fs.writeFileSync(path.join(postmanDir, "Demo_Relacion_Categoria.postman_collection.json"), JSON.stringify(demoCollection, null, 2) + "\n");

const demoEnv = {
  name: "Demo categoría - Local",
  values: Object.entries({ baseUrl: "http://localhost:3000", correoAdmin: "", contrasenaAdmin: "", tokenAdmin: "", demoCategoryName: "", demoCategoryId: "", demoProductName: "", demoProductId: "" }).map(([key, value]) => ({ key, value, enabled: true, type: "default" })),
  _postman_variable_scope: "environment",
  _postman_exported_using: "Postman/11",
};
fs.writeFileSync(path.join(postmanDir, "Demo_Relacion_Categoria_Local.postman_environment.json"), JSON.stringify(demoEnv, null, 2) + "\n");
