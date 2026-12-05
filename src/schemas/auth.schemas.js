const { z } = require("zod");
const { usuarioSchema } = require("./usuario.schema");

const registroSchema = usuarioSchema.pick({ nombre: true, correo: true, contrasena: true });
const loginSchema = z.object({
  correo: usuarioSchema.shape.correo,
  contrasena: z.string({ error: "Debe ser texto" }).min(1, "Ingresa tu contraseña").max(128, "Máximo 128 caracteres"),
});

module.exports = { registroSchema, loginSchema };
