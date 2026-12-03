-- Existing products receive the time this migration is applied.
ALTER TABLE "Producto" ADD COLUMN "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;
