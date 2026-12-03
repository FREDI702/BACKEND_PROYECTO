const { crearRutas } = require("../lib/crud");
const crearControlador = require("../controllers/envios.controllers");
const { envioSchema, envioPatchSchema } = require("../schemas/envio.schema");

module.exports = (client) =>
  crearRutas(crearControlador(client), { schema: envioSchema, patchSchema: envioPatchSchema });
