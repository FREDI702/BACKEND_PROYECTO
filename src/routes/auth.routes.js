const express = require("express");
const jwt = require("jsonwebtoken");
const validar = require("../middlewares/validar");
const { registroSchema, loginSchema } = require("../schemas/auth.schemas");
const crearControlador = require("../controllers/auth.controllers");
const crearLogin = require("../controllers/login.controller");

function autenticar(req, res, next) {
  const secret = process.env.JWT_SECRET;
  if (!secret || Buffer.byteLength(secret, "utf8") < 32) {
    return res.status(503).json({ error: "La autenticación no está configurada." });
  }
  const match = /^Bearer ([^\s]+)$/i.exec(req.get("authorization") || "");
  if (!match) return res.status(401).json({ error: "Token ausente o inválido." });
  let payload;
  try {
    payload = jwt.verify(match[1], secret, { algorithms: ["HS256"] });
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError) return res.status(401).json({ error: "Token ausente o inválido." });
    return next(error);
  }
  const sub = typeof payload === "object" && payload !== null ? payload.sub : undefined;
  const id = Number(sub);
  if (typeof sub !== "string" || !/^[1-9]\d*$/.test(sub) || !Number.isSafeInteger(id) || id > 2147483647) {
    return res.status(401).json({ error: "Token ausente o inválido." });
  }
  req.usuarioId = id;
  next();
}

module.exports = (client) => {
  const router = express.Router();
  const ctrl = crearControlador(client);
  router.post("/register", validar(registroSchema), ctrl.registrar);
  router.post("/login", validar(loginSchema), crearLogin(client));
  router.get("/perfil", autenticar, ctrl.perfil);
  return router;
};
