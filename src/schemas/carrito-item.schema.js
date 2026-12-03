const { z } = require("zod");
const { idRef, cantidad, parcial } = require("./comunes");

const carritoItemSchema = z.object({
  usuarioId: idRef,
  productoId: idRef,
  cantidad,
});

module.exports = { carritoItemSchema, carritoItemPatchSchema: parcial(carritoItemSchema) };
