const { crearControlador } = require("../lib/crud");

module.exports = (client) =>
  crearControlador({
    client,
    modelo: "venta",
    etiqueta: "Venta",
    decimales: ["total"],
    mensajeEliminar: "La venta tiene detalles o envío asociados y no se puede eliminar.",
  });
