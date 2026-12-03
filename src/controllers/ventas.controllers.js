const { crearControlador } = require("../lib/crud");

module.exports = (client) =>
  crearControlador({
    client,
    modelo: "venta",
    etiqueta: "Venta",
    decimales: ["total"],
    mensajeEliminar: "La venta tiene detalles o envío asociados y no se puede eliminar.",
  });

    // 5 ejemplos de POST (Swagger / Thunder Client). usuarioId debe existir.
    module.exports.ejemplosPost = [
      { usuarioId: 1, cliente: "Ana Torres", total: 189.9, metodoPago: "Yape", estadoPago: "Pagado" },
      { usuarioId: 2, cliente: "Luis Ramos", fecha: "2026-12-03T11:00:00", total: 248, metodoPago: "Tarjeta", estadoPago: "Pagado" },
      { usuarioId: 3, cliente: "María Quispe", total: 310, metodoPago: "Efectivo", estadoPago: "Pendiente" },
      { cliente: "Cliente invitado", total: 275.5, metodoPago: "Yape", estadoPago: "Pagado" },
      { usuarioId: 4, cliente: "Carlos Mendoza", total: 530, metodoPago: "Tarjeta", estadoPago: "Pagado" },
      ];

      // 5 ejemplos de PATCH: solo lo que cambia.
      module.exports.ejemplosPatch = [
        { estadoPago: "Pagado" },
        { total: 199.9 },
        { metodoPago: "Efectivo" },
        { cliente: "María Quispe R." },
        { estadoPago: "Pendiente", metodoPago: "Yape" },
    ];
