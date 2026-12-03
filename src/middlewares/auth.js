const { createHash, timingSafeEqual } = require("node:crypto");

function authorize(req, res, next) {
  const expected = process.env.PRODUCTOS_ADMIN_TOKEN;
  if (!expected) {
    return res.status(503).json({ error: "Las operaciones protegidas no están configuradas." });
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
  req.recursoId = id;
  next();
}

module.exports = { authorize, parseId };
