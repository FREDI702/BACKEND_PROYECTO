const { crearControlador } = require("../lib/crud");
const { hashContrasena } = require("../lib/password");

// La contraseña nunca se guarda ni se devuelve en texto plano.
const transformar = async ({ contrasena, ...resto }) =>
  contrasena === undefined ? resto : { ...resto, contrasenaHash: await hashContrasena(contrasena) };

module.exports = (client) =>
  crearControlador({
    client,
    modelo: "usuario",
    etiqueta: "Usuario",
    ocultar: ["contrasenaHash"],
    transformar,
    mensajeEliminar: "El usuario tiene ventas asociadas y no se puede eliminar.",
  });

// 5 ejemplos de POST (Swagger / Thunder Client).
module.exports.ejemplosPost = [
  { nombre: "Ana Torres", correo: "ana.torres@correo.com", contrasena: "ClaveSegura123", rol: "cliente" },
  { nombre: "Luis Ramos", correo: "luis.ramos@correo.com", contrasena: "ClaveSegura124", rol: "cliente" },
  { nombre: "María Quispe", correo: "maria.quispe@correo.com", contrasena: "ClaveSegura125", rol: "cliente" },
  { nombre: "Carlos Mendoza", correo: "carlos.mendoza@correo.com", contrasena: "ClaveSegura126", rol: "cliente" },
  { nombre: "Admin Tienda", correo: "admin@tienda.com", contrasena: "AdminSegura127", rol: "admin" },
];

  // 5 ejemplos de PATCH: solo lo que cambia.
  module.exports.ejemplosPatch = [
    { nombre: "Ana Torres Díaz" },
    { correo: "luis.ramos@nuevo.com" },
    { rol: "admin" },
    { contrasena: "NuevaClave1234" },
    { nombre: "Carlos Mendoza R.", rol: "cliente" },
  ];
