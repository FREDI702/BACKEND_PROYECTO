const { crearRutas } = require("../lib/crud");
const crearControlador = require("../controllers/ventas.controllers");
const { ventaSchema, ventaPatchSchema } = require("../schemas/venta.schema");

module.exports = (client) =>
  crearRutas(crearControlador(client), { schema: ventaSchema, patchSchema: ventaPatchSchema, nullables: ["usuarioId"] });
