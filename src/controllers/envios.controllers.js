const { crearControlador } = require("../lib/crud");

module.exports = (client) => crearControlador({ client, modelo: "envio", etiqueta: "Envío" });
