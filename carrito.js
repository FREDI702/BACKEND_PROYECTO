// Carrito de una tienda de perfumes: 5 perfumes con nombre, imagen, precio y cantidad.
const rosa = "\x1b[38;5;212m"; // rosado
const lila = "\x1b[38;5;183m"; // lila
const dorado = "\x1b[38;5;220m"; // dorado
const reset = "\x1b[0m";

const productos = [
  { nombre: "Rosa Imperial", imagen: "img/rosa-imperial.jpg", precio: 60, cantidad: 1 },
  { nombre: "Lila Nocturno", imagen: "img/lila-nocturno.jpg", precio: 45, cantidad: 2 },
  { nombre: "Ámbar Dorado", imagen: "img/ambar-dorado.jpg", precio: 50, cantidad: 1 },
  { nombre: "Jazmín Blanco", imagen: "img/jazmin-blanco.jpg", precio: 40, cantidad: 1 },
  { nombre: "Peonía Suave", imagen: "img/peonia-suave.jpg", precio: 40, cantidad: 1 },
];

console.log(`${dorado}✦ Boutique de Perfumes ✦${reset}`);
console.log(`${lila}Cantidad de productos: ${productos.length}${reset}`);
console.log(`${lila}Primer producto: ${productos[0].nombre}${reset}`);
console.log(`${lila}Último producto: ${productos[productos.length - 1].nombre}${reset}\n`);

let total = 0;
for (let i = 0; i < productos.length; i++) {
  const p = productos[i];
  const subtotal = p.precio * p.cantidad;
  total += subtotal;
  console.log(`${rosa}${p.nombre}${reset} (${p.imagen})`);
  console.log(`  S/ ${p.precio} x ${p.cantidad} = ${dorado}S/ ${subtotal}${reset}`);
}

console.log(`\n${dorado}Total a pagar: S/ ${total}${reset}`);
