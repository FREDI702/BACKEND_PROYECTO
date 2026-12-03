const express = require("express");
const { createHash, timingSafeEqual } = require("node:crypto");

const fields = ["nombre", "marca", "categoria", "presentacion", "precio", "stock", "vendidos", "imagen", "fecha"];
const optionalText = ["marca", "categoria", "presentacion", "imagen"];

function authorize(req, res, next) {
  const expected = process.env.PRODUCTOS_ADMIN_TOKEN;
  if (!expected) {
    return res.status(503).json({ error: "Las operaciones de escritura no están configuradas." });
  }
  const match = /^Bearer ([^\s]+)$/i.exec(req.get("authorization") || "");
  const digest = (value) => createHash("sha256").update(value).digest();
  if (!match || !timingSafeEqual(digest(match[1]), digest(expected))) {
    return res.status(401).json({ error: "Token de administrador inválido o ausente." });
  }
  next();
}

function parseId(req, res, next) {
  const id = Number(req.params.id);
  if (!/^[1-9]\d*$/.test(req.params.id) || !Number.isSafeInteger(id) || id > 2147483647) {
    return res.status(400).json({ error: "El id debe ser un entero positivo válido." });
  }
  req.productoId = id;
  next();
}

function validDate(value) {
  if (typeof value !== "string") return false;
  const parts = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})(\.\d{1,3})?(Z|[+-](\d{2}):(\d{2}))$/.exec(value);
  if (!parts) return false;
  const [, year, month, day, hour, minute, second, , , offsetHour, offsetMinute] = parts;
  const date = new Date(`${year}-${month}-${day}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) &&
    date.getUTCFullYear() === Number(year) && date.getUTCMonth() + 1 === Number(month) &&
    date.getUTCDate() === Number(day) && Number(hour) <= 23 &&
    Number(minute) <= 59 && Number(second) <= 59 &&
    (offsetHour === undefined || (Number(offsetHour) <= 23 && Number(offsetMinute) <= 59)) &&
    !Number.isNaN(Date.parse(value));
}

function validateProduct(req, res, next) {
  const body = req.body;
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return res.status(400).json({ error: "El cuerpo debe ser un objeto JSON." });
  }
  const keys = Object.keys(body);
  if (keys.length === 0 || keys.some((key) => !fields.includes(key))) {
    return res.status(400).json({ error: "El cuerpo contiene campos desconocidos o está vacío." });
  }
  const required = req.method === "PUT" ? ["nombre", "precio", "stock", "fecha"]
    : req.method === "POST" ? ["nombre", "fecha"] : [];
  if (required.some((key) => !Object.hasOwn(body, key))) {
    return res.status(400).json({ error: `Campos obligatorios: ${required.join(", ")}.` });
  }
  const data = {};
  for (const [key, value] of Object.entries(body)) {
    if (key === "nombre") {
      if (typeof value !== "string" || !value.trim()) {
        return res.status(400).json({ error: "El nombre no puede estar vacío." });
      }
      data.nombre = value.trim();
    } else if (optionalText.includes(key)) {
      if (value !== null && (typeof value !== "string" || !value.trim())) {
        return res.status(400).json({ error: `${key} debe ser texto no vacío o null.` });
      }
      data[key] = value === null ? null : value.trim();
    } else if (key === "stock" || key === "vendidos") {
      if (!Number.isInteger(value) || value < 0 || value > 2147483647) {
        return res.status(400).json({ error: `${key} debe ser un entero no negativo.` });
      }
      data[key] = value;
    } else if (key === "precio") {
      if (value !== null && ((typeof value !== "number" && typeof value !== "string") ||
          !/^\d{1,10}(\.\d{1,2})?$/.test(String(value)))) {
        return res.status(400).json({ error: "El precio debe ser no negativo, con hasta dos decimales, o null." });
      }
      data.precio = value === null ? null : String(value);
    } else if (key === "fecha") {
      if (!validDate(value)) {
        return res.status(400).json({ error: "La fecha debe ser ISO 8601 con zona horaria, por ejemplo 2026-12-03T10:00:00-05:00." });
      }
      data.fecha = new Date(value);
    }
  }
  if (req.method === "PUT") {
    for (const key of optionalText) {
      if (!Object.hasOwn(data, key)) data[key] = null;
    }
  }
  req.productoData = data;
  next();
}

function createProductosRouter(client) {
  const router = express.Router();
  const database = () => client || require("../lib/prisma");

  router.get("/", async (req, res) => {
    const productos = await database().producto.findMany({ orderBy: { id: "asc" } });
    res.json(productos);
  });
  router.get("/:id", parseId, async (req, res) => {
    const producto = await database().producto.findUnique({ where: { id: req.productoId } });
    if (!producto) return res.status(404).json({ error: "Producto no encontrado." });
    res.json(producto);
  });
  router.post("/", authorize, validateProduct, async (req, res) => {
    const producto = await database().producto.create({ data: req.productoData });
    res.status(201).json(producto);
  });
  router.put("/:id", authorize, parseId, validateProduct, update);
  router.patch("/:id", authorize, parseId, validateProduct, update);
  router.delete("/:id", authorize, parseId, async (req, res, next) => {
    try {
      await database().producto.delete({ where: { id: req.productoId } });
      res.status(204).end();
    } catch (error) {
      if (error.code === "P2025") return res.status(404).json({ error: "Producto no encontrado." });
      if (error.code === "P2003") return res.status(409).json({ error: "El producto tiene registros asociados y no se puede eliminar." });
      next(error);
    }
  });
  async function update(req, res, next) {
    try {
      const producto = await database().producto.update({
        where: { id: req.productoId },
        data: req.productoData,
      });
      res.json(producto);
    } catch (error) {
      if (error.code === "P2025") return res.status(404).json({ error: "Producto no encontrado." });
      next(error);
    }
  }
  return router;
}

module.exports = createProductosRouter;
