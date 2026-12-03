const { crearControlador } = require("../lib/crud");

module.exports = (client) =>
  crearControlador({
    client,
    modelo: "detalleVenta",
    etiqueta: "Detalle de venta",
    decimales: ["precioUnitario"],
  });
