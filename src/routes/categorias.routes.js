const express = require("express");
const crearControlador = require("../controllers/categorias.controllers");
const validar = require("../middlewares/validar");
const { autenticar, parseId } = require("../middlewares/auth");
const permitir = require("../middlewares/permitir");
const { categoriaSchema, categoriaPatchSchema } = require("../schemas/categoria.schema");

module.exports = (client) => {
  const router = express.Router();
  const ctrl = crearControlador(client);
  router.get("/", ctrl.listar);
  router.get("/:id", parseId, ctrl.obtener);
  router.post("/", autenticar, permitir("admin"), validar(categoriaSchema), ctrl.crear);
  router.put("/:id", autenticar, permitir("admin"), parseId, validar(categoriaSchema), ctrl.actualizar);
  router.patch("/:id", autenticar, permitir("admin"), parseId, validar(categoriaPatchSchema), ctrl.actualizar);
  router.delete("/:id", autenticar, permitir("admin"), parseId, ctrl.eliminar);
  return router;
};
