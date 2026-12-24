/*
  Warnings:

  - Added the required column `id_sector` to the `detalle_planificacion` table without a default value. This is not possible if the table is not empty.
  - Added the required column `nombre_sector` to the `detalle_planificacion` table without a default value. This is not possible if the table is not empty.
  - Added the required column `id_sector` to the `horarios` table without a default value. This is not possible if the table is not empty.

*/
-- CreateTable
CREATE TABLE "sectores" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "nombre" TEXT NOT NULL
);

-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_detalle_planificacion" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "id_planificacion" INTEGER NOT NULL,
    "id_empleado" INTEGER NOT NULL,
    "nombre_empleado" TEXT NOT NULL,
    "fecha" DATETIME NOT NULL,
    "nombre_dia" TEXT NOT NULL,
    "horario_entrada" TEXT NOT NULL,
    "horario_salida" TEXT NOT NULL,
    "id_sector" INTEGER NOT NULL,
    "nombre_sector" TEXT NOT NULL,
    CONSTRAINT "detalle_planificacion_id_planificacion_fkey" FOREIGN KEY ("id_planificacion") REFERENCES "planificaciones" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
INSERT INTO "new_detalle_planificacion" ("fecha", "horario_entrada", "horario_salida", "id", "id_empleado", "id_planificacion", "nombre_dia", "nombre_empleado") SELECT "fecha", "horario_entrada", "horario_salida", "id", "id_empleado", "id_planificacion", "nombre_dia", "nombre_empleado" FROM "detalle_planificacion";
DROP TABLE "detalle_planificacion";
ALTER TABLE "new_detalle_planificacion" RENAME TO "detalle_planificacion";
CREATE INDEX "detalle_planificacion_id_empleado_idx" ON "detalle_planificacion"("id_empleado");
CREATE INDEX "detalle_planificacion_id_planificacion_idx" ON "detalle_planificacion"("id_planificacion");
CREATE UNIQUE INDEX "detalle_planificacion_id_planificacion_nombre_empleado_fecha_horario_entrada_horario_salida_key" ON "detalle_planificacion"("id_planificacion", "nombre_empleado", "fecha", "horario_entrada", "horario_salida");
CREATE TABLE "new_horarios" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "id_dia" INTEGER NOT NULL,
    "horarioEntrada" TEXT NOT NULL,
    "horarioSalida" TEXT NOT NULL,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    "id_sector" INTEGER NOT NULL,
    CONSTRAINT "horarios_id_dia_fkey" FOREIGN KEY ("id_dia") REFERENCES "dias" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "horarios_id_sector_fkey" FOREIGN KEY ("id_sector") REFERENCES "sectores" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
INSERT INTO "new_horarios" ("created_at", "horarioEntrada", "horarioSalida", "id", "id_dia", "updated_at") SELECT "created_at", "horarioEntrada", "horarioSalida", "id", "id_dia", "updated_at" FROM "horarios";
DROP TABLE "horarios";
ALTER TABLE "new_horarios" RENAME TO "horarios";
CREATE INDEX "horarios_id_dia_idx" ON "horarios"("id_dia");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;

-- CreateIndex
CREATE UNIQUE INDEX "sectores_nombre_key" ON "sectores"("nombre");
