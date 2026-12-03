const { crearRutas } = require("../lib/crud");
const crearControlador = require("../controllers/carrito.controllers");
const { carritoItemSchema, carritoItemPatchSchema } = require("../schemas/carrito-item.schema");

module.exports = (client) =>
  crearRutas(crearControlador(client), { schema: carritoItemSchema, patchSchema: carritoItemPatchSchema });
