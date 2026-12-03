const { z } = require("zod");
const { texto, fecha, parcial } = require("./comunes");

const recepcionSchema = z.object({
  fecha,
  proveedor: texto(3),
});

module.exports = { recepcionSchema, recepcionPatchSchema: parcial(recepcionSchema) };
