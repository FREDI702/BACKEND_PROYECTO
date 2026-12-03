const { crearRutas } = require("../lib/crud");
const crearControlador = require("../controllers/recepciones.controllers");
const { recepcionSchema, recepcionPatchSchema } = require("../schemas/recepcion.schema");

module.exports = (client) =>
  crearRutas(crearControlador(client), { schema: recepcionSchema, patchSchema: recepcionPatchSchema });
