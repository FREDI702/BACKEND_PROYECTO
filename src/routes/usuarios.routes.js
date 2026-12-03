const { crearRutas } = require("../lib/crud");
const crearControlador = require("../controllers/usuarios.controllers");
const { usuarioSchema, usuarioPatchSchema } = require("../schemas/usuario.schema");

module.exports = (client) =>
  crearRutas(crearControlador(client), { schema: usuarioSchema, patchSchema: usuarioPatchSchema });
