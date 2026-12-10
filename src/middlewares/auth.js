const jwt = require("jsonwebtoken");

function autenticar(req, res, next) {
  const secret = process.env.JWT_SECRET;
  if (!secret || Buffer.byteLength(secret, "utf8") < 32) {
    return res.status(503).json({ error: "La autenticación no está configurada." });
  }
  const match = /^Bearer ([^\s]+)$/i.exec(req.get("authorization") || "");
  if (!match) return res.status(401).json({ error: "Token ausente o inválido." });
  try {
    const payload = jwt.verify(match[1], secret, { algorithms: ["HS256"] });
    const id = Number(payload.sub);
    if (typeof payload.sub !== "string" || !/^[1-9]\d*$/.test(payload.sub) || !Number.isSafeInteger(id) || id > 2147483647 || !["admin", "cliente"].includes(payload.rol)) {
      return res.status(401).json({ error: "Token ausente o inválido." });
    }
    req.usuario = { id, rol: payload.rol };
    next();
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError) return res.status(401).json({ error: "Token ausente o inválido." });
    next(error);
  }
}

const permitir = (...roles) => (req, res, next) => {
  if (!req.usuario || !roles.includes(req.usuario.rol)) {
    return res.status(403).json({ error: "No tienes permiso para realizar esta operación." });
  }
  next();
};

function parseId(req, res, next) {
  const id = Number(req.params.id);
  if (!/^[1-9]\d*$/.test(req.params.id) || !Number.isSafeInteger(id) || id > 2147483647) {
    return res.status(400).json({ error: "El id debe ser un entero positivo válido." });
  }
  req.recursoId = id;
  next();
}

module.exports = { autenticar, permitir, parseId };
