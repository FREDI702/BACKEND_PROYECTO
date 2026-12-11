// Autoriza únicamente los roles indicados. Debe usarse después de autenticar.
module.exports = (...roles) => (req, res, next) => {
  if (!req.usuario || !roles.includes(req.usuario.rol)) {
    return res.status(403).json({ error: "No tienes permiso para realizar esta operación." });
  }
  next();
};
