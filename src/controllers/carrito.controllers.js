const { crearControlador } = require("../lib/crud");

module.exports = (client) => crearControlador({ client, modelo: "carritoItem", etiqueta: "Ítem del carrito" });
