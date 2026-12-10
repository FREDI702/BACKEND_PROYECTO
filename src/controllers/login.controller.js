const jwt = require("jsonwebtoken");
const { verificarContrasena } = require("../lib/password");

module.exports = (client) => {
  const db = () => client || require("../lib/prisma");
  return async (req, res, next) => {
    try {
      const secret = process.env.JWT_SECRET;
      if (!secret || Buffer.byteLength(secret, "utf8") < 32) {
        return res.status(503).json({ error: "La autenticación no está configurada." });
      }
      const { correo, contrasena } = req.body;
      const usuario = await db().usuario.findUnique({ where: { correo } });
      if (!usuario || !(await verificarContrasena(contrasena, usuario.contrasenaHash))) {
        return res.status(401).json({ error: "Credenciales inválidas." });
      }
      const token = jwt.sign({ rol: usuario.rol }, secret, { algorithm: "HS256", subject: String(usuario.id), expiresIn: "2h" });
      res.json({ token });
    } catch (error) { next(error); }
  };
};
