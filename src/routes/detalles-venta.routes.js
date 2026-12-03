const { crearRutas } = require("../lib/crud");
const crearControlador = require("../controllers/detalles-venta.controllers");
const { detalleVentaSchema, detalleVentaPatchSchema } = require("../schemas/detalle-venta.schema");

module.exports = (client) =>
  crearRutas(crearControlador(client), { schema: detalleVentaSchema, patchSchema: detalleVentaPatchSchema });
