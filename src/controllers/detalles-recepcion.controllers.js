const { crearControlador } = require("../lib/crud");

module.exports = (client) =>
  crearControlador({ client, modelo: "detalleRecepcion", etiqueta: "Detalle de recepción" });

// 5 ejemplos de POST (Swagger / Thunder Client). recepcionId y productoId deben existir.
module.exports.ejemplosPost = [
  { recepcionId: 1, productoId: 1, nombre: "Néctar de Cairo", cantidad: 10, estadoProducto: "Nuevo" },
  { recepcionId: 2, productoId: 2, nombre: "Rosa Imperial", cantidad: 8, estadoProducto: "Nuevo" },
  { recepcionId: 3, productoId: 3, nombre: "Bosque Oscuro", cantidad: 5, estadoProducto: "Dañado" },
  { recepcionId: 4, productoId: 4, nombre: "Brisa de Cítricos", cantidad: 12, estadoProducto: "Nuevo" },
  { recepcionId: 5, productoId: 5, nombre: "Ámbar Nocturno", cantidad: 6, estadoProducto: "Nuevo" },
];

  // 5 ejemplos de PATCH: solo lo que cambia.
  module.exports.ejemplosPatch = [{ cantidad: 20 }, { estadoProducto: "Dañado" }, { estadoProducto: "Nuevo" }, { nombre: "Bosque Oscuro 50ml" }, { cantidad: 4, estadoProducto: "Usado" }];
