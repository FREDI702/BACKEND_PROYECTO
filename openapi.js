module.exports = {
  openapi: "3.0.3",
  info: {
    title: "Mi primera API en Express",
    version: "1.0.0",
    description: "Backend Developer Web",
  },
  paths: {
    "/health": {
      get: {
        tags: ["General"],
        summary: "Comprueba el estado de la API",
        responses: {
          "200": {
            description: "La API está disponible",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: { status: { type: "string", example: "ok" } },
                },
                example: { status: "ok" },
              },
            },
          },
        },
      },
    },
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
  nombre: { type: "string", minLength: 3, maxLength: 255, example: "Parlante JBL Go 3" },
  marca: { type: "string", nullable: true },
  categoriaId: { type: "integer", nullable: true, minimum: 1, example: 1 },
  presentacion: { type: "string", nullable: true },
  precio: { type: "number", exclusiveMinimum: true, minimum: 0, example: 159.9, description: "Mayor a 0, hasta 2 decimales." },
  stock: { type: "integer", minimum: 0, maximum: 2147483647, default: 0, example: 12 },
  vendidos: { type: "integer", minimum: 0, maximum: 2147483647 },
  imagen: { type: "string", nullable: true },
  fecha: {
    type: "string",
    format: "date-time",
    description: "Fecha ISO 8601. Se guarda en UTC.",
    example: "2026-12-03T10:00:00",
  },
};
const productSchema = {
  type: "object",
  properties: {
    id: { type: "integer", example: 1 },
    ...productProperties,
    categoria: { type: "object", nullable: true, properties: { id: { type: "integer" }, nombre: { type: "string" } } },
    precio: { type: "number", nullable: true, example: 159.9 },
    createdAt: { type: "string", format: "date-time" },
  },
};
const inputSchema = (required = []) => ({
  type: "object",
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
  400: jsonResponse("Datos inválidos", {
    type: "object",
    properties: {
      error: { type: "string", example: "Datos inválidos" },
      detalles: {
        type: "array",
        items: {
          type: "object",
          properties: {
            campo: { type: "string", example: "nombre" },
            mensaje: { type: "string", example: "Mínimo 3 caracteres" },
          },
        },
      },
    },
  }),
  401: { description: "Token ausente o inválido" },
  503: { description: "JWT_SECRET no configurado correctamente" },
};
const controllers = Object.fromEntries(
  ["productos", "usuarios", "ventas", "detalles-venta", "envios", "recepciones", "detalles-recepcion", "carrito"].map((n) => [
    n,
    require(`./src/controllers/${n}.controllers`),
  ]),
);
const ejemplos = (lista) =>
  Object.fromEntries(lista.map((value, i) => [`ejemplo${i + 1}`, { summary: `Ejemplo ${i + 1}`, value }]));
const body = (schema, lista) => ({
  required: true,
  content: { "application/json": { schema, ...(lista ? { examples: ejemplos(lista) } : {}) } },
});
// 5 ids de ejemplo para GET /{id}, PUT, PATCH y DELETE.
idParameter.examples = Object.fromEntries([1, 2, 3, 4, 5].map((v) => [`id${v}`, { summary: `Registro ${v}`, value: v }]));

module.exports.components = {
  securitySchemes: {
    adminToken: { type: "http", scheme: "bearer", bearerFormat: "JWT", description: "JWT de un usuario con rol admin." },
    usuarioToken: { type: "http", scheme: "bearer", bearerFormat: "JWT", description: "JWT obtenido en /api/auth/login." },
  },
};
const authUser = {
  type: "object",
  properties: {
    id: { type: "integer", example: 1 },
    nombre: { type: "string", example: "Ana Torres" },
    correo: { type: "string", format: "email", example: "ana@correo.com" },
    rol: { type: "string", example: "cliente" },
  },
};
const authInput = {
  nombre: { type: "string", minLength: 3, maxLength: 255, example: "Ana Torres" },
  correo: { type: "string", format: "email", maxLength: 255, example: "ana@correo.com" },
  contrasena: { type: "string", minLength: 8, maxLength: 128, writeOnly: true },
};
module.exports.paths["/api/auth/register"] = {
  post: {
    tags: ["Autenticación"], summary: "Registra una cuenta de cliente",
    requestBody: body({ type: "object", properties: authInput, required: ["nombre", "correo", "contrasena"] }),
    responses: { 201: jsonResponse("Usuario creado", authUser), 400: errors[400], 409: { description: "Correo ya registrado" } },
  },
};
module.exports.paths["/api/auth/login"] = {
  post: {
    tags: ["Autenticación"], summary: "Inicia sesión",
    requestBody: body({
      type: "object",
      properties: { correo: authInput.correo, contrasena: { ...authInput.contrasena, minLength: 1 } },
      required: ["correo", "contrasena"],
    }),
    responses: {
      200: jsonResponse("JWT válido por dos horas", { type: "object", properties: { token: { type: "string" } } }),
      400: errors[400], 401: { description: "Credenciales inválidas" }, 503: { description: "JWT_SECRET no configurado correctamente" },
    },
  },
};
module.exports.paths["/api/auth/perfil"] = {
  get: {
    tags: ["Autenticación"], summary: "Consulta el perfil del usuario autenticado",
    security: [{ usuarioToken: [] }],
    responses: { 200: jsonResponse("Perfil", authUser), 401: errors[401], 503: { description: "JWT_SECRET no configurado correctamente" } },
  },
};
module.exports.paths["/api/productos"] = {
  get: {
    tags: ["CRUD"],
    summary: "Lista productos paginados con su categoría",
    parameters: [
      { name: "page", in: "query", schema: { type: "integer", minimum: 1, default: 1 }, description: "Página solicitada." },
      { name: "limit", in: "query", schema: { type: "integer", minimum: 1, maximum: 50, default: 10 }, description: "Resultados por página, máximo 50." },
      { name: "categoriaId", in: "query", schema: { type: "integer", minimum: 1 }, description: "Filtra por id de categoría." },
      { name: "nombre", in: "query", schema: { type: "string" }, description: "Busca por parte del nombre, sin distinguir mayúsculas." },
    ],
    responses: { 200: jsonResponse("Página de productos", { type: "object", properties: { data: { type: "array", items: productSchema }, meta: { type: "object", properties: { page: { type: "integer" }, limit: { type: "integer" }, total: { type: "integer" }, totalPages: { type: "integer" } } } } }), 400: errors[400] },
  },
  post: {
    tags: ["CRUD"],
    summary: "Crea un producto",
    security: [{ usuarioToken: [] }],
    description: "Requiere un JWT válido. Los roles cliente y admin pueden crear productos.",
    requestBody: body(inputSchema(["nombre", "precio", "fecha"]), controllers.productos.ejemplosPost),
    responses: { 201: jsonResponse("Producto creado", productSchema), ...errors },
  },
};
module.exports.paths["/api/productos/{id}"] = {
  parameters: [idParameter],
  get: {
    tags: ["CRUD"],
    summary: "Obtiene un producto",
    responses: { 200: jsonResponse("Producto", productSchema), 400: errors[400], 404: { description: "Producto no encontrado" } },
  },
  put: {
    tags: ["CRUD"],
    summary: "Reemplaza los datos editables de un producto",
    security: [{ adminToken: [] }],
    description: "Solo rol admin. Un usuario con rol cliente recibe 403. Envía el registro completo con stock; los campos de texto opcionales omitidos se restablecen a null y vendidos conserva su valor si se omite.",
    requestBody: body(inputSchema(["nombre", "precio", "stock", "fecha"]), controllers.productos.ejemplosPost.map((ejemplo) => ({ stock: 0, ...ejemplo }))),
    responses: { 200: jsonResponse("Producto actualizado", productSchema), ...errors, 403: { description: "Requiere rol admin" }, 404: { description: "Producto no encontrado" } },
  },
  patch: {
    tags: ["CRUD"],
    summary: "Actualiza campos de un producto",
    security: [{ adminToken: [] }],
    description: "Solo rol admin; un usuario con rol cliente recibe 403. Envía únicamente los campos que cambian, por ejemplo { \"stock\": 7 }.",
    requestBody: body(inputSchema(), controllers.productos.ejemplosPatch),
    responses: { 200: jsonResponse("Producto actualizado", productSchema), ...errors, 403: { description: "Requiere rol admin" }, 404: { description: "Producto no encontrado" } },
  },
  delete: {
    tags: ["CRUD"],
    summary: "Elimina un producto sin registros asociados",
    security: [{ adminToken: [] }],
    description: "Solo rol admin. Un usuario autenticado recibe 403.",
    responses: { 204: { description: "Producto eliminado" }, ...errors, 403: { description: "Requiere rol admin" }, 404: { description: "Producto no encontrado" }, 409: { description: "Producto con registros asociados" } },
  },
};

// Tablas restantes: todas exigen el token de administrador.
const str = (example, extra = {}) => ({ type: "string", example, ...extra });
const int = (example) => ({ type: "integer", minimum: 1, example });
const num = (example) => ({ type: "number", example });
const date = (example) => ({ type: "string", format: "date-time", example });
const recursos = [
  {
    tag: "Usuarios", path: "/api/usuarios", singular: "usuario", required: ["nombre", "correo", "contrasena", "rol"],
    input: { nombre: str("Ana Torres"), correo: str("ana@correo.com", { format: "email" }), contrasena: str("ClaveSegura123", { minLength: 8, writeOnly: true }), rol: str("cliente") },
    output: { nombre: str("Ana Torres"), correo: str("ana@correo.com"), rol: str("cliente") },
    nota: "La contraseña se guarda con hash y nunca se devuelve.",
  },
  {
    tag: "Ventas", path: "/api/ventas", singular: "venta", required: ["cliente", "total", "metodoPago", "estadoPago"],
    input: { usuarioId: { ...int(1), nullable: true }, cliente: str("Ana Torres"), fecha: date("2026-12-03T10:00:00"), total: num(248), metodoPago: str("Yape"), estadoPago: str("Pagado") },
  },
  {
    tag: "Detalles de venta", path: "/api/detalles-venta", singular: "detalle de venta", required: ["ventaId", "productoId", "nombre", "precioUnitario", "cantidad"],
    input: { ventaId: int(1), productoId: int(1), nombre: str("Néctar de Cairo"), precioUnitario: num(189.9), cantidad: int(2) },
  },
  {
    tag: "Envíos", path: "/api/envios", singular: "envío", required: ["ventaId", "nombreCliente", "direccion", "ciudad", "telefono", "estado", "fecha"],
    input: { ventaId: int(1), nombreCliente: str("Ana Torres"), direccion: str("Av. Lima 123"), ciudad: str("Lima"), telefono: str("987654321"), estado: str("En camino"), fecha: date("2026-12-04T09:00:00") },
  },
  {
    tag: "Recepciones", path: "/api/recepciones", singular: "recepción", required: ["fecha", "proveedor"],
    input: { fecha: date("2026-12-03T08:00:00"), proveedor: str("Distribuidora Aroma") },
  },
  {
    tag: "Detalles de recepción", path: "/api/detalles-recepcion", singular: "detalle de recepción", required: ["recepcionId", "productoId", "nombre", "cantidad", "estadoProducto"],
    input: { recepcionId: int(1), productoId: int(1), nombre: str("Néctar de Cairo"), cantidad: int(10), estadoProducto: str("Nuevo") },
  },
  {
    tag: "Carrito", path: "/api/carrito", singular: "ítem del carrito", required: ["usuarioId", "productoId", "cantidad"],
    input: { usuarioId: int(1), productoId: int(1), cantidad: int(1) },
  },
];
const protegido = { security: [{ adminToken: [] }] };
for (const r of recursos) {
  const entrada = { type: "object", properties: r.input };
  const salida = { type: "object", properties: { id: { type: "integer", example: 1 }, ...(r.output || r.input) } };
  const noEncontrado = { description: `${r.singular[0].toUpperCase()}${r.singular.slice(1)} no encontrado` };
  const conflicto = { description: "Valor único repetido o registros asociados" };
  const clave = r.path.replace("/api/", "");
  const writeBody = (required, lista) => body({ ...entrada, ...(required ? { required: r.required } : {}) }, lista);
  module.exports.paths[r.path] = {
    get: { tags: [r.tag], summary: `Lista ${r.tag.toLowerCase()}`, ...protegido, responses: { 200: jsonResponse("Lista", { type: "array", items: salida }), 401: errors[401], 403: { description: "Requiere rol admin" }, 503: errors[503] } },
    post: {
      tags: [r.tag], summary: `Crea ${r.singular}`, ...(r.nota ? { description: r.nota } : {}), ...protegido,
      requestBody: writeBody(true, controllers[clave].ejemplosPost),
      responses: { 201: jsonResponse("Creado", salida), ...errors, 403: { description: "Requiere rol admin" }, 409: conflicto },
    },
  };
  module.exports.paths[`${r.path}/{id}`] = {
    parameters: [idParameter],
    get: { tags: [r.tag], summary: `Obtiene ${r.singular}`, ...protegido, responses: { 200: jsonResponse("Registro", salida), 400: errors[400], 401: errors[401], 403: { description: "Requiere rol admin" }, 404: noEncontrado } },
    put: { tags: [r.tag], summary: `Reemplaza ${r.singular}`, ...protegido,     requestBody: writeBody(true, controllers[clave].ejemplosPost), responses: { 200: jsonResponse("Actualizado", salida), ...errors, 403: { description: "Requiere rol admin" }, 404: noEncontrado, 409: conflicto } },
        patch: { tags: [r.tag], summary: `Actualiza campos de ${r.singular}`, ...protegido, requestBody: writeBody(false, controllers[clave].ejemplosPatch), responses: { 200: jsonResponse("Actualizado", salida), ...errors, 403: { description: "Requiere rol admin" }, 404: noEncontrado, 409: conflicto } },
    delete: { tags: [r.tag], summary: `Elimina ${r.singular}`, ...protegido, responses: { 204: { description: "Eliminado" }, ...errors, 403: { description: "Requiere rol admin" }, 404: noEncontrado, 409: conflicto } },
  };
}

const categoriaInput = { type: "object", properties: { nombre: { type: "string", minLength: 2, maxLength: 100, example: "Accesorios" } }, required: ["nombre"] };
const categoriaOutput = { type: "object", properties: { id: { type: "integer", example: 1 }, nombre: { type: "string", example: "Accesorios" }, productos: { type: "array", items: productSchema } } };
const categoriaAuth = { security: [{ adminToken: [] }] };
module.exports.paths["/api/categorias"] = {
  get: { tags: ["Categorías"], summary: "Lista categorías con sus productos", responses: { 200: jsonResponse("Categorías", { type: "array", items: categoriaOutput }) } },
  post: { tags: ["Categorías"], summary: "Crea una categoría (solo admin)", ...categoriaAuth, requestBody: body(categoriaInput), responses: { 201: jsonResponse("Categoría creada", categoriaOutput), ...errors, 403: { description: "El rol cliente no puede crear categorías" }, 409: { description: "Nombre repetido" } } },
};
module.exports.paths["/api/categorias/{id}"] = {
  parameters: [idParameter],
  get: { tags: ["Categorías"], summary: "Obtiene una categoría con sus productos", responses: { 200: jsonResponse("Categoría", categoriaOutput), 400: errors[400], 404: { description: "Categoría no encontrada" } } },
  put: { tags: ["Categorías"], summary: "Reemplaza una categoría (solo admin)", ...categoriaAuth, requestBody: body(categoriaInput), responses: { 200: jsonResponse("Categoría actualizada", categoriaOutput), ...errors, 403: { description: "El rol cliente no tiene permiso" }, 404: { description: "Categoría no encontrada" }, 409: { description: "Nombre repetido" } } },
  patch: { tags: ["Categorías"], summary: "Actualiza una categoría (solo admin)", ...categoriaAuth, requestBody: body({ type: "object", properties: categoriaInput.properties }), responses: { 200: jsonResponse("Categoría actualizada", categoriaOutput), ...errors, 403: { description: "El rol cliente no tiene permiso" }, 404: { description: "Categoría no encontrada" } } },
  delete: { tags: ["Categorías"], summary: "Elimina una categoría sin productos (solo admin)", ...categoriaAuth, responses: { 204: { description: "Eliminada" }, ...errors, 403: { description: "El rol cliente no tiene permiso" }, 404: { description: "Categoría no encontrada" }, 409: { description: "Tiene productos asociados" } } },
};
