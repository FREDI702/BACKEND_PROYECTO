const express = require("express");
const validar = require("../middlewares/validar");
const { registroSchema, loginSchema } = require("../schemas/auth.schemas");
const crearControlador = require("../controllers/auth.controllers");
const crearLogin = require("../controllers/login.controller");

const { autenticar } = require("../middlewares/auth");

module.exports = (client) => {
  const router = express.Router();
  const ctrl = crearControlador(client);
  router.post("/register", validar(registroSchema), ctrl.registrar);
  router.post("/login", validar(loginSchema), crearLogin(client));
  router.get("/perfil", autenticar, (req, res, next) => { req.usuarioId = req.usuario.id; next(); }, ctrl.perfil);
  return router;
};
