const { crearControlador } = require("../lib/crud");

module.exports = (client) =>
  crearControlador({
    client,
    modelo: "recepcion",
    etiqueta: "Recepción",
    mensajeEliminar: "La recepción tiene detalles asociados y no se puede eliminar.",
  });

    // 5 ejemplos de POST (Swagger / Thunder Client).
    module.exports.ejemplosPost = [
      { fecha: "2026-12-01T08:00:00", proveedor: "Distribuidora Aroma" },
      { fecha: "2026-12-01T14:00:00", proveedor: "Importaciones Oriente" },
      { fecha: "2026-12-02T09:30:00", proveedor: "Perfumería Mayorista" },
      { fecha: "2026-12-02T15:00:00", proveedor: "Distribuidora Aroma" },
      { fecha: "2026-12-03T08:30:00", proveedor: "Importaciones Oriente" },
    ];

    // 5 ejemplos de PATCH: solo lo que cambia.
    module.exports.ejemplosPatch = [
      { proveedor: "Distribuidora Aroma" },
      { proveedor: "Perfumería Mayorista" },
      { fecha: "2026-12-04T09:00:00" },
      { fecha: "2026-12-04T16:00:00", proveedor: "Importaciones Oriente" },
      { proveedor: "Aromas del Sur" },
    ];
