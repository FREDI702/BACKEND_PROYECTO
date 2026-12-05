const { hashContrasena } = require("../lib/password");

module.exports = (client) => {
  const db = () => client || require("../lib/prisma");

  return {
    async registrar(req, res, next) {
      try {
        const { nombre, correo, contrasena } = req.body;
        const usuario = await db().usuario.create({
          data: { nombre, correo, contrasenaHash: await hashContrasena(contrasena), rol: "cliente" },
          select: { id: true, nombre: true, correo: true, rol: true },
        });
        res.status(201).json(usuario);
      } catch (error) {
        if (error.code === "P2002") return res.status(409).json({ error: "El correo ya está registrado." });
        next(error);
      }
    },
    async perfil(req, res, next) {
      try {
        const usuario = await db().usuario.findUnique({
          where: { id: req.usuarioId },
          select: { id: true, nombre: true, correo: true, rol: true },
        });
        if (!usuario) return res.status(401).json({ error: "Usuario no disponible." });
        res.json(usuario);
      } catch (error) { next(error); }
    },
  };
};
