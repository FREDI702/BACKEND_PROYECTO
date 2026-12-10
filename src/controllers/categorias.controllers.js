function crearControlador(client) {
  const db = () => client || require("../lib/prisma");
  const salida = (categoria) => ({
    ...categoria,
    ...(categoria.productos ? { productos: categoria.productos.map((p) => ({ ...p, precio: p.precio == null ? null : Number(p.precio) })) } : {}),
  });
  return {
    async listar(req, res, next) {
      try { res.json((await db().categoria.findMany({ orderBy: { id: "asc" }, include: { productos: true } })).map(salida)); }
      catch (error) { next(error); }
    },
    async obtener(req, res, next) {
      try {
        const categoria = await db().categoria.findUnique({ where: { id: req.recursoId }, include: { productos: true } });
        if (!categoria) return res.status(404).json({ error: "Categoría no encontrada." });
        res.json(salida(categoria));
      } catch (error) { next(error); }
    },
    async crear(req, res, next) {
      try { res.status(201).json(await db().categoria.create({ data: req.body })); }
      catch (error) {
        if (error.code === "P2002") return res.status(409).json({ error: "Ya existe una categoría con ese nombre." });
        next(error);
      }
    },
    async actualizar(req, res, next) {
      try { res.json(await db().categoria.update({ where: { id: req.recursoId }, data: req.body })); }
      catch (error) {
        if (error.code === "P2025") return res.status(404).json({ error: "Categoría no encontrada." });
        if (error.code === "P2002") return res.status(409).json({ error: "Ya existe una categoría con ese nombre." });
        next(error);
      }
    },
    async eliminar(req, res, next) {
      try { await db().categoria.delete({ where: { id: req.recursoId } }); res.status(204).end(); }
      catch (error) {
        if (error.code === "P2025") return res.status(404).json({ error: "Categoría no encontrada." });
        if (error.code === "P2003") return res.status(409).json({ error: "La categoría tiene productos asociados." });
        next(error);
      }
    },
  };
}

module.exports = crearControlador;
