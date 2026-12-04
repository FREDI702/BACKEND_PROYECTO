# Backend del proyecto

## Desarrollo

Instala dependencias con `npm install`, que también genera el cliente de Prisma mediante `postinstall`. Configura `DATABASE_URL` en `.env` sin subir el archivo a Git. El proyecto necesita Node.js 24 para Prisma 7.

`npm run build` genera el cliente de Prisma y aplica las migraciones pendientes (`migrate deploy`) contra `DATABASE_URL`; úsalo como Build Command en Render (`npm install && npm run build`). Ejecuta las pruebas con `npm test`, arranca con `npm start` o `npm run dev` (reinicio automático). La documentación está disponible en `/api-docs`.

## Productos

`GET /api/productos` y `GET /api/productos/:id` consultan productos. `POST`, `PUT`, `PATCH` y `DELETE` requieren `Authorization: Bearer <token>`: configura `PRODUCTOS_ADMIN_TOKEN` con un valor secreto largo y aleatorio en el entorno. Sin ese valor, las escrituras devuelven 503. En Swagger, usa **Authorize** para proporcionar el token. No compartas ni subas el token.

Los datos se validan con Zod (`src/schemas/producto.schema.js`, middleware `src/middlewares/validar.js`) y los errores devuelven 400 con `{ error, detalles: [{ campo, mensaje }] }`: nombre de al menos 3 caracteres, precio mayor a 0 con hasta 2 decimales, stock entero ≥ 0 (0 si se omite) y fecha válida (por ejemplo `2026-12-03T10:00:00`; se guarda en UTC). Los campos desconocidos se ignoran. Códigos: 201 al crear, 204 al eliminar, 404 si no existe (P2025), 409 por valor único repetido (P2002) o producto con registros asociados, 400 por relación inexistente (P2003). `POST` requiere nombre, precio y fecha; `PUT` además stock; los textos opcionales omitidos en `PUT` se restablecen a `null`, mientras que `vendidos` se conserva si se omite. `PATCH` solo cambia los campos enviados. No se pueden eliminar productos vinculados a ventas, recepciones o carritos.

## Otras tablas

Cada tabla tiene sus propios archivos (`src/schemas`, `src/controllers`, `src/routes`) con CRUD completo y validación Zod: `/api/usuarios`, `/api/ventas`, `/api/detalles-venta`, `/api/envios`, `/api/recepciones`, `/api/detalles-recepcion` y `/api/carrito`. Contienen datos personales, por lo que **todos los métodos, incluido GET**, requieren `Authorization: Bearer <PRODUCTOS_ADMIN_TOKEN>`. Las contraseñas de `/api/usuarios` se envían como `contrasena`, se guardan con hash (scrypt) y nunca se devuelven. Un `id` de relación inexistente responde 400 y eliminar registros con dependientes responde 409.

## Migración

La migración `20261203000000_producto_created_at` agrega `createdAt`. Para productos existentes representa el momento en que se aplica la migración, no su fecha real de creación. Primero respalda y prueba en una base de desarrollo. Después, para una base de destino autorizada, aplica las migraciones con `npx prisma migrate deploy --config prisma7.config.ts`; no uses `migrate dev` en producción. `npm run build` también ejecuta `migrate deploy`, así que solo debe correr contra bases autorizadas.
