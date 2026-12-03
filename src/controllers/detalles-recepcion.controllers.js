const { crearControlador } = require("../lib/crud");

module.exports = (client) =>
  crearControlador({ client, modelo: "detalleRecepcion", etiqueta: "Detalle de recepción" });
