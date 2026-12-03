const { crearControlador } = require("../lib/crud");

module.exports = (client) =>
  crearControlador({
    client,
    modelo: "recepcion",
    etiqueta: "Recepción",
    mensajeEliminar: "La recepción tiene detalles asociados y no se puede eliminar.",
  });
