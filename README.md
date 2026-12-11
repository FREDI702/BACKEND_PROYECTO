# Backend del proyecto

## Desarrollo

Instala dependencias con `npm install`, que también genera el cliente de Prisma mediante `postinstall`. Copia `.env.example` a `.env` y configura `DATABASE_URL` (Neon pooled) y `JWT_SECRET` con al menos 32 bytes, sin subir los valores reales a Git. El proyecto necesita Node.js 24 para Prisma 7.

`npm run build` genera el cliente de Prisma y aplica las migraciones pendientes (`migrate deploy`) contra `DATABASE_URL`; úsalo como Build Command en Render (`npm install && npm run build`). Ejecuta las pruebas con `npm test`, arranca con `npm start` o `npm run dev` (reinicio automático). La documentación está disponible en `/api-docs`.

## Productos

`GET /api/productos` y `GET /api/productos/:id` consultan productos. El listado acepta `page` (1 por defecto), `limit` (10 por defecto, máximo 50), `categoriaId` y `nombre`, y responde `{ data, meta }` con la categoría incluida. Las escrituras requieren `Authorization: Bearer <JWT>` de `/api/auth/login`: rol `cliente` puede crear productos; solo `admin` puede editar o eliminar. Categorías tienen CRUD en `/api/categorias`; sus GET incluyen productos y sus escrituras son solo para admin.

### Matriz de permisos de productos

| Operación | Sin token | Cliente | Admin |
| --- | --- | --- | --- |
| GET listado/detalle | 200 | 200 | 200 |
| POST crear | 401 | 201 | 201 |
| PUT reemplazar | 401 | 403 | 200 |
| PATCH modificar | 401 | 403 | 200 |
| DELETE eliminar | 401 | 403 | 204 |

El middleware `src/middlewares/permitir.js` comprueba roles después de `autenticar`; los productos y categorías lo aplican en PUT, PATCH y DELETE, y los CRUD de gestión lo aplican a todas sus rutas. Para probarlo, registra una cuenta normal con `POST /api/auth/register`. Crea o asigna una cuenta admin en tu base de desarrollo cambiando su campo `rol` a `admin` (por ejemplo, desde Prisma Studio), y luego inicia sesión con ambas cuentas. Guarda sus datos solo en el entorno local de Postman (`correoUsuario`, `contrasenaUsuario`, `correoAdmin`, `contrasenaAdmin`); no los subas al repositorio.

Los datos se validan con Zod (`src/schemas/producto.schema.js`, middleware `src/middlewares/validar.js`) y los errores devuelven 400 con `{ error, detalles: [{ campo, mensaje }] }`: nombre de al menos 3 caracteres, precio mayor a 0 con hasta 2 decimales, stock entero ≥ 0 (0 si se omite), fecha válida y `categoriaId` opcional. Los campos desconocidos se ignoran. Códigos: 201 al crear, 204 al eliminar, 400 por datos o categoría inexistente, 401 sin token, 403 si el rol no puede escribir y 404 si no existe. `POST` requiere nombre, precio y fecha; `PUT` además stock. `PATCH` solo cambia los campos enviados. No se pueden eliminar productos vinculados a ventas, recepciones o carritos.

## Otras tablas

Cada tabla tiene sus propios archivos (`src/schemas`, `src/controllers`, `src/routes`) con CRUD completo y validación Zod: `/api/usuarios`, `/api/ventas`, `/api/detalles-venta`, `/api/envios`, `/api/recepciones`, `/api/detalles-recepcion` y `/api/carrito`. Todos esos endpoints requieren JWT de admin. Las contraseñas de `/api/usuarios` se envían como `contrasena`, se guardan con bcrypt y nunca se devuelven; los hashes scrypt anteriores siguen aceptándose al iniciar sesión. Un `id` de relación inexistente responde 400 y eliminar registros con dependientes responde 409.

## Autenticación de usuarios

Para probar en local, configura en `.env` un `JWT_SECRET` secreto y aleatorio de al menos 32 bytes. Nunca publiques este valor.

- `POST /api/auth/register`: envía `{"nombre":"Ana Torres","correo":"ana@correo.com","contrasena":"ClaveSegura123"}`. El registro es público, crea únicamente el rol `cliente` y responde 201; un correo existente responde 409.
- `POST /api/auth/login`: envía `{"correo":"ana@correo.com","contrasena":"ClaveSegura123"}`. Responde con un `token` JWT válido por dos horas; credenciales incorrectas responden 401.
- `GET /api/auth/perfil`: envía `Authorization: Bearer <token JWT>` para consultar el usuario sin exponer su contraseña.

Los usuarios nuevos reciben rol `cliente`. Un admin debe asignarse manualmente desde la base de datos; nunca se puede elegir ese rol en el registro público. El JWT contiene el rol y dura dos horas. Rutas de gestión como `/api/ventas` y `/api/usuarios` requieren rol admin. Login y rutas protegidas responden 503 si `JWT_SECRET` no está configurado correctamente.

## Categorías y migración

`Categoria` tiene muchos `Producto`; cada producto puede tener una categoría o ninguna. La migración `20261210000000_categoria_producto` normaliza los nombres existentes y conserva la asociación de los productos. Aplica migraciones con `npm run build` solo después de configurar la base de datos de destino.

## Postman y Render

La colección está en `postman/Proyecto_Final_API.postman_collection.json`; configura el entorno local o Render con `baseUrl`, `correoUsuario`, `contrasenaUsuario`, `correoAdmin` y `contrasenaAdmin`. El entorno exportado no contiene secretos. Los scripts de login guardan los tokens automáticamente. `render.yaml` define el servicio, los comandos y las variables secretas; conéctalo a Render desde el repositorio y completa `DATABASE_URL`, `DATABASE_URL_UNPOOLED` (directa) y `JWT_SECRET` en el asistente. El Build Command aplica migraciones pendientes; la URL de Swagger es `/api-docs` y la comprobación de salud es `/health`. No se incluyen credenciales de prueba: configura las cuentas localmente y crea el rol admin desde la base de datos.

## Migración

La migración `20261203000000_producto_created_at` agrega `createdAt`. Para productos existentes representa el momento en que se aplica la migración, no su fecha real de creación. Primero respalda y prueba en una base de desarrollo. Después, para una base de destino autorizada, aplica las migraciones con `npx prisma migrate deploy --config prisma7.config.ts`; no uses `migrate dev` en producción. `npm run build` también ejecuta `migrate deploy`, así que solo debe correr contra bases autorizadas.

## Evidencias de la práctica CRUD

En `/api-docs`, pulsa **Authorize** y pega un JWT de admin obtenido en `/api/auth/login`. Prueba `POST /api/productos` con nombre, precio, stock y fecha válidos; debe responder 201. Prueba otro POST con nombre vacío y precio negativo; debe responder 400 con detalles. Captura ambas respuestas sin mostrar el token.

Con el id creado, prueba PATCH (`{"stock":7}`), PUT con un id inexistente, DELETE del producto de prueba y GET del mismo id: las respuestas esperadas son 200, 404, 204 y 404, respectivamente. Comprueba los cambios en Neon. Estas pruebas modifican la base configurada; elimina únicamente el producto creado para la prueba.

La entrega solicita la URL pública de Swagger, las capturas del Runner y el enlace al commit. La colección de `postman/` incluye los nueve casos críticos y entornos para Local y Render; configura las credenciales de prueba localmente y no exportes valores de tokens o contraseñas.
