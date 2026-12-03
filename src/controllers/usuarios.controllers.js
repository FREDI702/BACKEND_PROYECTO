const { crearControlador } = require("../lib/crud");
const { hashContrasena } = require("../lib/password");

// La contraseña nunca se guarda ni se devuelve en texto plano.
const transformar = async ({ contrasena, ...resto }) =>
  contrasena === undefined ? resto : { ...resto, contrasenaHash: await hashContrasena(contrasena) };

module.exports = (client) =>
  crearControlador({
    client,
    modelo: "usuario",
    etiqueta: "Usuario",
    ocultar: ["contrasenaHash"],
    transformar,
    mensajeEliminar: "El usuario tiene ventas asociadas y no se puede eliminar.",
  });
