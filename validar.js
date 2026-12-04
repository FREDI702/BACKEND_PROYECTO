const validar = require("./src/middlewares/validar");
const { productoSchema } = require("./src/schemas/producto.schema");

module.exports = validar(productoSchema);