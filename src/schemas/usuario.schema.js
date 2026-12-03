const { z } = require("zod");
const { texto, parcial } = require("./comunes");

const usuarioSchema = z.object({
  nombre: texto(3),
  correo: z.string({ error: "Debe ser texto" }).trim().toLowerCase().max(255, "Máximo 255 caracteres").email("Correo inválido"),
  contrasena: z.string({ error: "Debe ser texto" }).min(8, "Mínimo 8 caracteres").max(128, "Máximo 128 caracteres"),
  rol: texto(3, 30).toLowerCase(),
});

module.exports = { usuarioSchema, usuarioPatchSchema: parcial(usuarioSchema) };
