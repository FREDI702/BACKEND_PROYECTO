-- Keep existing category names while normalizing them into a 1:N relation.
CREATE TABLE "Categoria" (
    "id" SERIAL NOT NULL,
    "nombre" TEXT NOT NULL,
    CONSTRAINT "Categoria_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "Categoria_nombre_key" ON "Categoria"("nombre");

INSERT INTO "Categoria" ("nombre")
SELECT DISTINCT btrim("categoria")
FROM "Producto"
WHERE "categoria" IS NOT NULL AND btrim("categoria") <> ''
ON CONFLICT ("nombre") DO NOTHING;

ALTER TABLE "Producto" ADD COLUMN "categoriaId" INTEGER;

UPDATE "Producto" AS p
SET "categoriaId" = c."id"
FROM "Categoria" AS c
WHERE btrim(p."categoria") = c."nombre";

ALTER TABLE "Producto" DROP COLUMN "categoria";

ALTER TABLE "Producto"
ADD CONSTRAINT "Producto_categoriaId_fkey"
FOREIGN KEY ("categoriaId") REFERENCES "Categoria"("id")
ON DELETE RESTRICT ON UPDATE CASCADE;

CREATE INDEX "Producto_categoriaId_idx" ON "Producto"("categoriaId");
