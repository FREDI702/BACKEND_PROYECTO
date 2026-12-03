const { crearControlador } = require("../lib/crud");

module.exports = (client) =>
  crearControlador({
    client,
    modelo: "detalleVenta",
    etiqueta: "Detalle de venta",
    decimales: ["precioUnitario"],
  });

// 5 ejemplos de POST (Swagger / Thunder Client). ventaId y productoId deben existir.
module.exports.ejemplosPost = [
  { ventaId: 1, productoId: 1, nombre: "Néctar de Cairo", precioUnitario: 189.9, cantidad: 1 },
  { ventaId: 2, productoId: 2, nombre: "Rosa Imperial", precioUnitario: 248, cantidad: 1 },
  { ventaId: 3, productoId: 3, nombre: "Bosque Oscuro", precioUnitario: 310, cantidad: 1 },
  { ventaId: 4, productoId: 4, nombre: "Brisa de Cítricos", precioUnitario: 275.5, cantidad: 1 },
  { ventaId: 5, productoId: 5, nombre: "Ámbar Nocturno", precioUnitario: 265, cantidad: 2 },
];

  // 5 ejemplos de PATCH: solo lo que cambia.
  module.exports.ejemplosPatch = [{ cantidad: 3 }, { precioUnitario: 180 }, { nombre: "Rosa Imperial 100ml" }, { cantidad: 1 }, { precioUnitario: 299.9, cantidad: 2 }];
