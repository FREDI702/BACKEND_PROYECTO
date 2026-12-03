function createProductosController(client) {
  const database = () => client || require("../lib/prisma");

  // precio es Decimal en la base; la API lo expone como número.
  const salida = (p) => ({ ...p, precio: p.precio == null ? null : Number(p.precio) });

  function errorPrisma(error, res, next, onP2003) {
    if (error.code === "P2025") return res.status(404).json({ error: "Producto no encontrado." });
    if (error.code === "P2002") return res.status(409).json({ error: "Ya existe un registro con ese valor único." });
    if (error.code === "P2003") return res.status(onP2003.status).json({ error: onP2003.error });
    next(error);
  }
  const relacion = { status: 400, error: "La relación indicada no existe." };

  async function listar(req, res, next) {
    try {
      const productos = await database().producto.findMany({ orderBy: { id: "asc" } });
      res.json(productos.map(salida));
    } catch (error) { next(error); }
  }

  async function obtener(req, res, next) {
    try {
      const producto = await database().producto.findUnique({ where: { id: req.productoId } });
      if (!producto) return res.status(404).json({ error: "Producto no encontrado." });
      res.json(salida(producto));
    } catch (error) { next(error); }
  }

  async function crear(req, res, next) {
    try {
      const nuevo = await database().producto.create({ data: req.body });
      res.status(201).json(salida(nuevo));
    } catch (error) { errorPrisma(error, res, next, relacion); }
  }

  async function actualizar(req, res, next) {
    try {
      const producto = await database().producto.update({
        where: { id: req.productoId },
        data: req.body,
      });
      res.json(salida(producto));
    } catch (error) { errorPrisma(error, res, next, relacion); }
  }

  async function eliminar(req, res, next) {
    try {
      await database().producto.delete({ where: { id: req.productoId } });
      res.status(204).end();
    } catch (error) {
      errorPrisma(error, res, next, { status: 409, error: "El producto tiene registros asociados y no se puede eliminar." });
    }
  }

  return { listar, obtener, crear, actualizar, eliminar };
}

module.exports = createProductosController;

// 5 ejemplos de POST (Swagger / Thunder Client).
module.exports.ejemplosPost = [
  { nombre: "Parlante JBL Go 3", precio: 159.9, stock: 12, fecha: "2026-12-03T10:00:00" },
  { nombre: "Mouse inalámbrico", precio: 49.9, stock: 30, fecha: "2026-12-03T10:05:00", marca: "Logitech", categoria: "Accesorios" },
  { nombre: "Teclado mecánico", precio: 219, stock: 8, fecha: "2026-12-03T10:10:00", marca: "Redragon", presentacion: "60%" },
  { nombre: "Audífonos Bluetooth", precio: 129.5, stock: 15, fecha: "2026-12-03T10:15:00", categoria: "Audio" },
  { nombre: "Cargador USB-C 30W", precio: 59.9, fecha: "2026-12-03T10:20:00" },
];

// 5 ejemplos de PATCH: solo lo que cambia.
module.exports.ejemplosPatch = [{ stock: 7 }, { precio: 139.9 }, { nombre: "Parlante JBL Go 4" }, { marca: "JBL" }, { categoria: "Audio" }];
