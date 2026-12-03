// 1. Creen un carrito con cinco productos (perfumes)
const productos = [
  { nombre: "Rosa Imperial", imagen: "img/rosa-imperial.jpg", precio: 60, cantidad: 1 },
  { nombre: "Lila Nocturno", imagen: "img/lila-nocturno.jpg", precio: 45, cantidad: 2 },
  { nombre: "Ámbar Dorado", imagen: "img/ambar-dorado.jpg", precio: 50, cantidad: 1 },
  { nombre: "Jazmín Blanco", imagen: "img/jazmin-blanco.jpg", precio: 40, cantidad: 1 },
  { nombre: "Peonía Suave", imagen: "img/peonia-suave.jpg", precio: 40, cantidad: 1 },
];

// 2. Muestren cuántos productos hay usando length
console.log("Cantidad de productos: " + productos.length);

// 3. Muestren el primer y último producto
console.log("Primer producto:", productos[0].nombre);
console.log("Último producto:", productos[productos.length - 1].nombre);

// 4. Calculen el total usando for (precio x cantidad)
let total = 0;
for (let i = 0; i < productos.length; i++) {
  total += productos[i].precio * productos[i].cantidad;
}
console.log("Total a pagar: " + total);
