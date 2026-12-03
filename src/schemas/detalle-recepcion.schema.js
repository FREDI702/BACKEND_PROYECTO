const { z } = require("zod");
const { texto, idRef, cantidad, parcial } = require("./comunes");

const detalleRecepcionSchema = z.object({
  recepcionId: idRef,
  productoId: idRef,
  nombre: texto(3),
  cantidad,
  estadoProducto: texto(3, 50),
});

module.exports = { detalleRecepcionSchema, detalleRecepcionPatchSchema: parcial(detalleRecepcionSchema) };
