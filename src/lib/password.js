const { randomBytes, scrypt, timingSafeEqual } = require("node:crypto");
const { promisify } = require("node:util");

const derivar = promisify(scrypt);

async function hashContrasena(contrasena) {
  const sal = randomBytes(16);
  const hash = await derivar(contrasena, sal, 64);
  return `scrypt$${sal.toString("hex")}$${hash.toString("hex")}`;
}

async function verificarContrasena(contrasena, guardado) {
  const [alg, sal, hash] = guardado.split("$");
  if (alg !== "scrypt" || !sal || !hash) return false;
  const calculado = await derivar(contrasena, Buffer.from(sal, "hex"), 64);
  return timingSafeEqual(calculado, Buffer.from(hash, "hex"));
}

module.exports = { hashContrasena, verificarContrasena };
