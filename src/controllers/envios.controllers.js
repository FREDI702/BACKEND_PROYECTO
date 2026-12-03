const { crearControlador } = require("../lib/crud");

module.exports = (client) => crearControlador({ client, modelo: "envio", etiqueta: "Envío" });

// 5 ejemplos de POST (Swagger / Thunder Client). ventaId debe existir.
module.exports.ejemplosPost = [
  { ventaId: 1, nombreCliente: "Ana Torres", direccion: "Av. Lima 123", ciudad: "Lima", telefono: "987654321", estado: "Pendiente", fecha: "2026-12-04T09:00:00" },
  { ventaId: 2, nombreCliente: "Luis Ramos", direccion: "Jr. Cusco 456", ciudad: "Arequipa", telefono: "987654322", estado: "En camino", fecha: "2026-12-04T10:00:00" },
  { ventaId: 3, nombreCliente: "María Quispe", direccion: "Calle Sol 789", ciudad: "Cusco", telefono: "987654323", estado: "Entregado", fecha: "2026-12-04T11:00:00" },
  { ventaId: 4, nombreCliente: "Cliente invitado", direccion: "Av. Grau 321", ciudad: "Piura", telefono: "987654324", estado: "Pendiente", fecha: "2026-12-05T09:00:00" },
  { ventaId: 5, nombreCliente: "Carlos Mendoza", direccion: "Av. Arequipa 654", ciudad: "Lima", telefono: "987654325", estado: "En camino", fecha: "2026-12-05T10:00:00" },
];

  // 5 ejemplos de PATCH: solo lo que cambia.
  module.exports.ejemplosPatch = [
    { estado: "Entregado" },
    { estado: "En camino" },
    { direccion: "Av. Brasil 100" },
    { telefono: "999888777" },
    { ciudad: "Trujillo", direccion: "Jr. Pizarro 45" },
  ];
