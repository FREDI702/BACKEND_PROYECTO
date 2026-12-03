const { z } = require("zod");
const { texto, idRef, dinero, fecha, parcial } = require("./comunes");

const ventaSchema = z.object({
  usuarioId: idRef.nullable().optional(),
  cliente: texto(3),
  fecha: fecha.optional(),
  total: dinero(true),
  metodoPago: texto(3, 50),
  estadoPago: texto(3, 50),
});

module.exports = { ventaSchema, ventaPatchSchema: parcial(ventaSchema) };
