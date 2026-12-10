const bcrypt = require("bcryptjs");
const { scrypt, timingSafeEqual } = require("node:crypto");
const { promisify } = require("node:util");

const derivar = promisify(scrypt);

async function hashContrasena(contrasena) {
  return bcrypt.hash(contrasena, 12);
}

async function verificarContrasena(contrasena, guardado) {
  if (guardado.startsWith("$2")) return bcrypt.compare(contrasena, guardado);
  // Permite iniciar sesión con hashes scrypt guardados por versiones anteriores.
  const [alg, sal, hash] = guardado.split("$");
  if (alg !== "scrypt" || !sal || !hash) return false;
  const esperado = Buffer.from(hash, "hex");
  const calculado = await derivar(contrasena, Buffer.from(sal, "hex"), esperado.length);
  return calculado.length === esperado.length && timingSafeEqual(calculado, esperado);
}

module.exports = { hashContrasena, verificarContrasena };
