function createProductosController(client) {
  const database = () => client || require("../lib/prisma");

  async function listar(req, res) {
    const productos = await database().producto.findMany({ orderBy: { id: "asc" } });
    res.json(productos);
  }

  async function obtener(req, res) {
    const producto = await database().producto.findUnique({ where: { id: req.productoId } });
    if (!producto) return res.status(404).json({ error: "Producto no encontrado." });
    res.json(producto);
  }

  async function crear(req, res) {
    const producto = await database().producto.create({ data: req.productoData });
    res.status(201).json(producto);
  }

  async function actualizar(req, res, next) {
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

  async function eliminar(req, res, next) {
    try {
      await database().producto.delete({ where: { id: req.productoId } });
      res.status(204).end();
    } catch (error) {
      if (error.code === "P2025") return res.status(404).json({ error: "Producto no encontrado." });
      if (error.code === "P2003") return res.status(409).json({ error: "El producto tiene registros asociados y no se puede eliminar." });
      next(error);
    }
  }

  return { listar, obtener, crear, actualizar, eliminar };
}

module.exports = createProductosController;
