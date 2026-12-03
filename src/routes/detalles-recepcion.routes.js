const { crearRutas } = require("../lib/crud");
const crearControlador = require("../controllers/detalles-recepcion.controllers");
const { detalleRecepcionSchema, detalleRecepcionPatchSchema } = require("../schemas/detalle-recepcion.schema");

module.exports = (client) =>
  crearRutas(crearControlador(client), { schema: detalleRecepcionSchema, patchSchema: detalleRecepcionPatchSchema });
