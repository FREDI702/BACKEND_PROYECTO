const express = require("express");
const { createHash, timingSafeEqual } = require("node:crypto");
const createProductosController = require("../controllers/productos.controller");
const validar = require("../middlewares/validar");
const { productoSchema, productoPatchSchema } = require("../schemas/producto.schema");

const optionalText = ["marca", "categoria", "presentacion", "imagen"];

function authorize(req, res, next) {
  const expected = process.env.PRODUCTOS_ADMIN_TOKEN;
  if (!expected) {
    return res.status(503).json({ error: "Las operaciones de escritura no están configuradas." });
  }
  const match = /^Bearer ([^\s]+)$/i.exec(req.get("authorization") || "");
  const digest = (value) => createHash("sha256").update(value).digest();
  if (!match || !timingSafeEqual(digest(match[1]), digest(expected))) {
    return res.status(401).json({ error: "Token de administrador inválido o ausente." });
  }
  next();
}

function parseId(req, res, next) {
  const id = Number(req.params.id);
  if (!/^[1-9]\d*$/.test(req.params.id) || !Number.isSafeInteger(id) || id > 2147483647) {
    return res.status(400).json({ error: "El id debe ser un entero positivo válido." });
  }
  req.productoId = id;
  next();
}

// PUT reemplaza la ficha: los textos opcionales omitidos se restablecen a null.
function reemplazarOpcionales(req, res, next) {
  for (const key of optionalText) {
    if (!Object.hasOwn(req.body, key)) req.body[key] = null;
  }
  next();
}

function createProductosRouter(client) {
  const router = express.Router();
  const ctrl = createProductosController(client);

  router.get("/", ctrl.listar);
  router.get("/:id", parseId, ctrl.obtener);
  router.post("/", authorize, validar(productoSchema), ctrl.crear);
  router.put("/:id", authorize, parseId, validar(productoSchema), reemplazarOpcionales, ctrl.actualizar);
  router.patch("/:id", authorize, parseId, validar(productoPatchSchema), ctrl.actualizar);
  router.delete("/:id", authorize, parseId, ctrl.eliminar);
  return router;
}

module.exports = createProductosRouter;
