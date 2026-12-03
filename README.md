# Backend del proyecto

## Desarrollo

Instala dependencias con `npm install`. Configura `DATABASE_URL` en `.env` sin subir el archivo a Git. El proyecto necesita Node.js 24 para Prisma 7.

Genera el cliente con `npm run build`, ejecuta las pruebas con `npm test` y arranca con `npm start`. La documentación está disponible en `/api-docs`.

## Productos

`GET /api/productos` y `GET /api/productos/:id` consultan productos. `POST`, `PUT`, `PATCH` y `DELETE` requieren `Authorization: Bearer <token>`: configura `PRODUCTOS_ADMIN_TOKEN` con un valor secreto largo y aleatorio en el entorno. Sin ese valor, las escrituras devuelven 503. En Swagger, usa **Authorize** para proporcionar el token. No compartas ni subas el token.

Envía fechas ISO 8601 con zona horaria, por ejemplo `2026-12-03T10:00:00-05:00`. Los precios se almacenan como decimales y se devuelven como texto para conservar precisión. `PUT` requiere nombre, precio, stock y fecha; los textos opcionales omitidos se restablecen a `null`, mientras que `vendidos` se conserva si se omite. `PATCH` solo cambia los campos enviados. No se pueden eliminar productos vinculados a ventas, recepciones o carritos.

## Migración

La migración `20261203000000_producto_created_at` agrega `createdAt`. Para productos existentes representa el momento en que se aplica la migración, no su fecha real de creación. Primero respalda y prueba en una base de desarrollo. Después, para una base de destino autorizada, aplica las migraciones con `npx prisma migrate deploy --config prisma7.config.ts`; no uses `migrate dev` en producción. `npm run build` genera el cliente, pero no aplica migraciones.
