const { z } = require("zod");

const MAX_INT = 2147483647;

const texto = (min = 1, max = 255) =>
  z.string({ error: "Debe ser texto" }).trim().min(min, min === 1 ? "No puede estar vacío" : `Mínimo ${min} caracteres`).max(max, `Máximo ${max} caracteres`);

const idRef = z.number({ error: "Debe ser un número" }).int("Debe ser un entero").min(1, "Debe ser mayor a 0").max(MAX_INT, "Valor demasiado grande");

const cantidad = z.number({ error: "Debe ser un número" }).int("Debe ser un entero").min(1, "Debe ser al menos 1").max(MAX_INT, "Valor demasiado grande");

const dinero = (permitirCero = false) => {
  const n = z.number({ error: "Debe ser un número" });
  return (permitirCero ? n.min(0, "No puede ser negativo") : n.positive("Debe ser mayor a 0"))
    .max(9999999999.99, "Valor demasiado grande")
    .refine((v) => Math.abs(Math.round(v * 100) - v * 100) < 1e-6, "Máximo 2 decimales");
};

// Solo texto: z.coerce.date() convertiría null o números en fechas de 1970.
// Date() reajusta días inexistentes (31 de febrero), por eso se comprueba el calendario aparte.
const fecha = z
  .string({ error: "Fecha inválida" })
  .refine((v) => {
    const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(v);
    if (!m) return false;
    const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
    return d.getUTCMonth() === +m[2] - 1 && d.getUTCDate() === +m[3];
  }, "Fecha inválida")
  .pipe(z.coerce.date({ error: "Fecha inválida" }));

const parcial = (schema) =>
  schema.partial().refine((data) => Object.keys(data).length > 0, "Envía al menos un campo");

module.exports = { texto, idRef, cantidad, dinero, fecha, parcial };
