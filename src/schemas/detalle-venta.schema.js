const { z } = require("zod");
const { texto, idRef, cantidad, dinero, parcial } = require("./comunes");

const detalleVentaSchema = z.object({
  ventaId: idRef,
  productoId: idRef,
  nombre: texto(3),
  precioUnitario: dinero(),
  cantidad,
});

module.exports = { detalleVentaSchema, detalleVentaPatchSchema: parcial(detalleVentaSchema) };
