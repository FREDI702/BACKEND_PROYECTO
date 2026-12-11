const express = require("express");
const createProductosController = require("../controllers/productos.controllers");
const validar = require("../middlewares/validar");
const { autenticar } = require("../middlewares/auth");
const permitir = require("../middlewares/permitir");
const { productoSchema, productoPutSchema, productoPatchSchema } = require("../schemas/producto.schema");

const optionalText = ["marca", "categoriaId", "presentacion", "imagen"];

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
  router.post("/", autenticar, validar(productoSchema), ctrl.crear);
  router.put("/:id", autenticar, permitir("admin"), parseId, validar(productoPutSchema), reemplazarOpcionales, ctrl.actualizar);
  router.patch("/:id", autenticar, permitir("admin"), parseId, validar(productoPatchSchema), ctrl.actualizar);
  router.delete("/:id", autenticar, permitir("admin"), parseId, ctrl.eliminar);
  return router;
}

module.exports = createProductosRouter;
