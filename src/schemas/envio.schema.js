const { z } = require("zod");
const { texto, idRef, fecha, parcial } = require("./comunes");

const envioSchema = z.object({
  ventaId: idRef,
  nombreCliente: texto(3),
  direccion: texto(5),
  ciudad: texto(2, 100),
  telefono: z.string({ error: "Debe ser texto" }).trim().regex(/^\+?\d{7,15}$/, "Teléfono inválido (7 a 15 dígitos)"),
  estado: texto(3, 50),
  fecha,
});

module.exports = { envioSchema, envioPatchSchema: parcial(envioSchema) };
