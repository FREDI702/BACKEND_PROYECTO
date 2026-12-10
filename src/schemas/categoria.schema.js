const { z } = require("zod");

const categoriaSchema = z.object({
  nombre: z.string({ error: "Debe ser texto" }).trim().min(2, "Mínimo 2 caracteres").max(100, "Máximo 100 caracteres"),
});

const categoriaPatchSchema = categoriaSchema.partial().refine((data) => Object.keys(data).length > 0, "Envía al menos un campo");

module.exports = { categoriaSchema, categoriaPatchSchema };
