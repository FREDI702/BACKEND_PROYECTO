const { crearControlador } = require("../lib/crud");

module.exports = (client) => crearControlador({ client, modelo: "carritoItem", etiqueta: "Ítem del carrito" });

// 5 ejemplos de POST (Swagger / Thunder Client). usuarioId y productoId deben existir.
module.exports.ejemplosPost = [
  { usuarioId: 1, productoId: 1, cantidad: 1 },
  { usuarioId: 1, productoId: 2, cantidad: 2 },
  { usuarioId: 2, productoId: 3, cantidad: 1 },
  { usuarioId: 3, productoId: 4, cantidad: 3 },
  { usuarioId: 4, productoId: 5, cantidad: 1 },
];

  // 5 ejemplos de PATCH: solo lo que cambia.
  module.exports.ejemplosPatch = [{ cantidad: 2 }, { cantidad: 5 }, { cantidad: 1 }, { productoId: 2 }, { cantidad: 10 }];
