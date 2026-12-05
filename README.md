# Backend del proyecto

## Desarrollo

Instala dependencias con `npm install`, que también genera el cliente de Prisma mediante `postinstall`. Configura `DATABASE_URL` en `.env` sin subir el archivo a Git. El proyecto necesita Node.js 24 para Prisma 7.

`npm run build` genera el cliente de Prisma y aplica las migraciones pendientes (`migrate deploy`) contra `DATABASE_URL`; úsalo como Build Command en Render (`npm install && npm run build`). Ejecuta las pruebas con `npm test`, arranca con `npm start` o `npm run dev` (reinicio automático). La documentación está disponible en `/api-docs`.

## Productos

`GET /api/productos` y `GET /api/productos/:id` consultan productos. `POST`, `PUT`, `PATCH` y `DELETE` requieren `Authorization: Bearer <token>`: configura `PRODUCTOS_ADMIN_TOKEN` con un valor secreto largo y aleatorio en el entorno. Sin ese valor, las escrituras devuelven 503. En Swagger, usa **Authorize** para proporcionar el token. No compartas ni subas el token.

Los datos se validan con Zod (`src/schemas/producto.schema.js`, middleware `src/middlewares/validar.js`) y los errores devuelven 400 con `{ error, detalles: [{ campo, mensaje }] }`: nombre de al menos 3 caracteres, precio mayor a 0 con hasta 2 decimales, stock entero ≥ 0 (0 si se omite) y fecha válida (por ejemplo `2026-12-03T10:00:00`; se guarda en UTC). Los campos desconocidos se ignoran. Códigos: 201 al crear, 204 al eliminar, 404 si no existe (P2025), 409 por valor único repetido (P2002) o producto con registros asociados, 400 por relación inexistente (P2003). `POST` requiere nombre, precio y fecha; `PUT` además stock; los textos opcionales omitidos en `PUT` se restablecen a `null`, mientras que `vendidos` se conserva si se omite. `PATCH` solo cambia los campos enviados. No se pueden eliminar productos vinculados a ventas, recepciones o carritos.

## Otras tablas

Cada tabla tiene sus propios archivos (`src/schemas`, `src/controllers`, `src/routes`) con CRUD completo y validación Zod: `/api/usuarios`, `/api/ventas`, `/api/detalles-venta`, `/api/envios`, `/api/recepciones`, `/api/detalles-recepcion` y `/api/carrito`. Contienen datos personales, por lo que **todos los métodos, incluido GET**, requieren `Authorization: Bearer <PRODUCTOS_ADMIN_TOKEN>`. Las contraseñas de `/api/usuarios` se envían como `contrasena`, se guardan con hash (scrypt) y nunca se devuelven. Un `id` de relación inexistente responde 400 y eliminar registros con dependientes responde 409.

## Autenticación de usuarios

Para probar en local, configura en `.env` un `JWT_SECRET` secreto y aleatorio de al menos 32 bytes, distinto de `PRODUCTOS_ADMIN_TOKEN`, y reinicia el servidor. Nunca publiques estos valores.

- `POST /api/auth/register`: envía `{"nombre":"Ana Torres","correo":"ana@correo.com","contrasena":"ClaveSegura123"}`. El registro es público, crea únicamente el rol `cliente` y responde 201; un correo existente responde 409.
- `POST /api/auth/login`: envía `{"correo":"ana@correo.com","contrasena":"ClaveSegura123"}`. Responde con un `token` JWT válido por dos horas; credenciales incorrectas responden 401.
- `GET /api/auth/perfil`: envía `Authorization: Bearer <token JWT>` para consultar el usuario sin exponer su contraseña.

Los usuarios existentes creados mediante `/api/usuarios` pueden iniciar sesión con su contraseña. El JWT de usuario solo permite consultar el perfil: las rutas existentes siguen requiriendo `PRODUCTOS_ADMIN_TOKEN`. Login y perfil responden 503 si `JWT_SECRET` no está configurado correctamente. Antes de publicar el registro y login, configura HTTPS, protección contra intentos repetidos y monitoreo.

## Migración

La migración `20261203000000_producto_created_at` agrega `createdAt`. Para productos existentes representa el momento en que se aplica la migración, no su fecha real de creación. Primero respalda y prueba en una base de desarrollo. Después, para una base de destino autorizada, aplica las migraciones con `npx prisma migrate deploy --config prisma7.config.ts`; no uses `migrate dev` en producción. `npm run build` también ejecuta `migrate deploy`, así que solo debe correr contra bases autorizadas.

## Evidencias de la práctica CRUD

En `/api-docs`, pulsa **Authorize** y escribe el valor de `PRODUCTOS_ADMIN_TOKEN`. Prueba `POST /api/productos` con nombre, precio, stock y fecha válidos; debe responder 201. Prueba otro POST con nombre vacío y precio negativo; debe responder 400 con detalles. Captura ambas respuestas sin mostrar el token.

Con el id creado, prueba PATCH (`{"stock":7}`), PUT con un id inexistente, DELETE del producto de prueba y GET del mismo id: las respuestas esperadas son 200, 404, 204 y 404, respectivamente. Comprueba los cambios en Neon. Estas pruebas modifican la base configurada; elimina únicamente el producto creado para la prueba.

La entrega solicita la URL pública de Swagger, las capturas del 201 y 400, y el enlace al commit del CRUD. La colección `docs/postman-collection.json` ofrece las mismas pruebas en Postman: configura `base` y el token en sus variables sin compartirlos. Sus peticiones de limpieza eliminan los registros de prueba creados por la colección.
