module.exports = {
  openapi: "3.0.3",
  info: {
    title: "Mi primera API en Express",
    version: "1.0.0",
    description: "Backend Developer Web",
  },
  paths: {
    "/api/saludo": {
      get: {
        tags: ["General"],
        summary: "Devuelve un saludo",
        responses: {
          "200": {
            description: "Saludo devuelto correctamente",
            content: {
              "application/json": {
                example: { mensaje: "Hola desde mi API" },
                schema: {
                  type: "object",
                  properties: {
                    mensaje: {
                      type: "string",
                      example: "Hola desde mi API",
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
    //NIVEL 1
    "/api/yo": {
      get: {
        tags: ["General"],
        summary: "Devuelve mi nombre y carrera",
        responses: {
          "200": {
            description: "Datos personales devueltos correctamente",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    nombre: {
                      type: "string",
                      example: "FREDI",
                    },
                    carrera: {
                      type: "string",
                      example: "Ingeniero de software",
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
    //NIVEL2
    "/api/edad/{anio}": {
      get: {
        tags: ["General"],
        summary: "Calcula una edad aproximada a partir del año de nacimiento",
        parameters: [
          {
            name: "anio",
            in: "path",
            required: true,
            description: "Año de nacimiento, entre 1900 y el año actual",
            schema: {
              type: "integer",
              example: 2000,
            },
          },
        ],
        responses: {
          "200": {
            description: "Edad aproximada calculada correctamente",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    anioNacimiento: {
                      type: "integer",
                      example: 2000,
                    },
                    edad: {
                      type: "integer",
                      example: 26,
                    },
                    aproximada: {
                      type: "boolean",
                      example: true,
                    },
                  },
                },
              },
            },
          },
          "400": {
            description: "El año de nacimiento no es válido",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    error: {
                      type: "string",
                      example: "El año debe ser un número entre 1900 y 2026.",
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
  },
};

const productProperties = {
  nombre: { type: "string", example: "Parlante JBL Go 3" },
  marca: { type: "string", nullable: true },
  categoria: { type: "string", nullable: true },
  presentacion: { type: "string", nullable: true },
  precio: {
    oneOf: [{ type: "number", minimum: 0 }, { type: "string", example: "159.90" }],
    nullable: true,
    description: "Hasta 10 dígitos enteros y 2 decimales. La respuesta devuelve texto decimal.",
  },
  stock: { type: "integer", minimum: 0, maximum: 2147483647, example: 12 },
  vendidos: { type: "integer", minimum: 0, maximum: 2147483647 },
  imagen: { type: "string", nullable: true },
  fecha: {
    type: "string",
    format: "date-time",
    description: "Fecha ISO 8601 con zona horaria explícita.",
    example: "2026-12-03T10:00:00-05:00",
  },
};
const productSchema = {
  type: "object",
  properties: {
    id: { type: "integer", example: 1 },
    ...productProperties,
    precio: { type: "string", nullable: true, example: "159.90" },
    createdAt: { type: "string", format: "date-time" },
  },
};
const inputSchema = (required = []) => ({
  type: "object",
  additionalProperties: false,
  properties: productProperties,
  ...(required.length ? { required } : {}),
});
const idParameter = {
  name: "id",
  in: "path",
  required: true,
  schema: { type: "integer", minimum: 1, maximum: 2147483647 },
};
const jsonResponse = (description, schema) => ({
  description,
  content: { "application/json": { schema } },
});
const errors = {
  400: { description: "Datos inválidos" },
  401: { description: "Token ausente o inválido" },
  503: { description: "Token de administrador no configurado" },
};
const body = (schema) => ({
  required: true,
  content: { "application/json": { schema } },
});

module.exports.components = {
  securitySchemes: {
    adminToken: { type: "http", scheme: "bearer", description: "Token configurado como PRODUCTOS_ADMIN_TOKEN." },
  },
};
module.exports.paths["/api/productos"] = {
  get: {
    tags: ["Productos"],
    summary: "Lista los productos",
    responses: { 200: jsonResponse("Productos", { type: "array", items: productSchema }) },
  },
  post: {
    tags: ["Productos"],
    summary: "Crea un producto",
    security: [{ adminToken: [] }],
    requestBody: body(inputSchema(["nombre", "fecha"])),
    responses: { 201: jsonResponse("Producto creado", productSchema), ...errors },
  },
};
module.exports.paths["/api/productos/{id}"] = {
  parameters: [idParameter],
  get: {
    tags: ["Productos"],
    summary: "Obtiene un producto",
    responses: { 200: jsonResponse("Producto", productSchema), 400: errors[400], 404: { description: "Producto no encontrado" } },
  },
  put: {
    tags: ["Productos"],
    summary: "Reemplaza los datos editables de un producto",
    description: "Los textos opcionales omitidos se restablecen a null; vendidos se conserva si se omite.",
    security: [{ adminToken: [] }],
    requestBody: body(inputSchema(["nombre", "precio", "stock", "fecha"])),
    responses: { 200: jsonResponse("Producto actualizado", productSchema), ...errors, 404: { description: "Producto no encontrado" } },
  },
  patch: {
    tags: ["Productos"],
    summary: "Actualiza campos de un producto",
    security: [{ adminToken: [] }],
    requestBody: body(inputSchema()),
    responses: { 200: jsonResponse("Producto actualizado", productSchema), ...errors, 404: { description: "Producto no encontrado" } },
  },
  delete: {
    tags: ["Productos"],
    summary: "Elimina un producto sin registros asociados",
    security: [{ adminToken: [] }],
    responses: { 204: { description: "Producto eliminado" }, ...errors, 404: { description: "Producto no encontrado" }, 409: { description: "Producto con registros asociados" } },
  },
};