/*
  Warnings:

  - You are about to drop the `auditoria` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `empleados_tarjetas` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `horarios_empleados` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `semana` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the column `modulos` on the `empleados` table. All the data in the column will be lost.
  - You are about to drop the column `cantidadEmpleados` on the `horarios` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[nombre]` on the table `dias` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `id_empleado` to the `tarjetas` table without a default value. This is not possible if the table is not empty.

*/
-- DropIndex
DROP INDEX "auditoria_id_administrador_idx";

-- DropIndex
DROP INDEX "empleados_tarjetas_id_empleado_idx";

-- DropIndex
DROP INDEX "empleados_tarjetas_id_tarjeta_key";

-- DropIndex
DROP INDEX "horarios_empleados_id_contenedor_id_semana_key";

-- DropIndex
DROP INDEX "horarios_empleados_id_empleado_idx";

-- DropIndex
DROP INDEX "horarios_empleados_id_semana_idx";

-- DropIndex
DROP INDEX "semana_anio_numeroSemana_key";

-- DropTable
PRAGMA foreign_keys=off;
DROP TABLE "auditoria";
PRAGMA foreign_keys=on;

-- DropTable
PRAGMA foreign_keys=off;
DROP TABLE "empleados_tarjetas";
PRAGMA foreign_keys=on;

-- DropTable
PRAGMA foreign_keys=off;
DROP TABLE "horarios_empleados";
PRAGMA foreign_keys=on;

-- DropTable
PRAGMA foreign_keys=off;
DROP TABLE "semana";
PRAGMA foreign_keys=on;

-- CreateTable
CREATE TABLE "planificaciones" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "fecha_inicio" DATETIME NOT NULL,
    "fecha_fin" DATETIME NOT NULL,
    "numero_version" INTEGER NOT NULL,
    "id_administrador" INTEGER NOT NULL,
    "nombre_administrador" TEXT NOT NULL,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "detalle_planificacion" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "id_planificacion" INTEGER NOT NULL,
    "nombre_empleado" TEXT NOT NULL,
    "fecha" DATETIME NOT NULL,
    "nombre_dia" TEXT NOT NULL,
    "horario_entrada" TEXT NOT NULL,
    "horario_salida" TEXT NOT NULL,
    CONSTRAINT "detalle_planificacion_id_planificacion_fkey" FOREIGN KEY ("id_planificacion") REFERENCES "planificaciones" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_administradores" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "nombre" TEXT NOT NULL,
    "password_hash" TEXT NOT NULL,
    "rol" TEXT NOT NULL DEFAULT 'COMUN',
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL
);
INSERT INTO "new_administradores" ("created_at", "id", "nombre", "password_hash", "updated_at") SELECT "created_at", "id", "nombre", "password_hash", "updated_at" FROM "administradores";
DROP TABLE "administradores";
ALTER TABLE "new_administradores" RENAME TO "administradores";
CREATE UNIQUE INDEX "administradores_nombre_key" ON "administradores"("nombre");
CREATE TABLE "new_contenedores" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "id_horario" INTEGER NOT NULL,
    "id_tarjeta" INTEGER,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    CONSTRAINT "contenedores_id_horario_fkey" FOREIGN KEY ("id_horario") REFERENCES "horarios" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "contenedores_id_tarjeta_fkey" FOREIGN KEY ("id_tarjeta") REFERENCES "tarjetas" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_contenedores" ("created_at", "id", "id_horario", "id_tarjeta", "updated_at") SELECT "created_at", "id", "id_horario", "id_tarjeta", "updated_at" FROM "contenedores";
DROP TABLE "contenedores";
ALTER TABLE "new_contenedores" RENAME TO "contenedores";
CREATE UNIQUE INDEX "contenedores_id_tarjeta_key" ON "contenedores"("id_tarjeta");
CREATE INDEX "contenedores_id_horario_idx" ON "contenedores"("id_horario");
CREATE TABLE "new_empleados" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "nombre" TEXT NOT NULL,
    "horasSemanales" INTEGER NOT NULL,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL
);
INSERT INTO "new_empleados" ("created_at", "horasSemanales", "id", "nombre", "updated_at") SELECT "created_at", "horasSemanales", "id", "nombre", "updated_at" FROM "empleados";
DROP TABLE "empleados";
ALTER TABLE "new_empleados" RENAME TO "empleados";
CREATE TABLE "new_horarios" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "id_dia" INTEGER NOT NULL,
    "horarioEntrada" TEXT NOT NULL,
    "horarioSalida" TEXT NOT NULL,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    CONSTRAINT "horarios_id_dia_fkey" FOREIGN KEY ("id_dia") REFERENCES "dias" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
INSERT INTO "new_horarios" ("created_at", "horarioEntrada", "horarioSalida", "id", "id_dia", "updated_at") SELECT "created_at", "horarioEntrada", "horarioSalida", "id", "id_dia", "updated_at" FROM "horarios";
DROP TABLE "horarios";
ALTER TABLE "new_horarios" RENAME TO "horarios";
CREATE INDEX "horarios_id_dia_idx" ON "horarios"("id_dia");
CREATE TABLE "new_tarjetas" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "id_empleado" INTEGER NOT NULL,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    CONSTRAINT "tarjetas_id_empleado_fkey" FOREIGN KEY ("id_empleado") REFERENCES "empleados" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
INSERT INTO "new_tarjetas" ("created_at", "id", "updated_at") SELECT "created_at", "id", "updated_at" FROM "tarjetas";
DROP TABLE "tarjetas";
ALTER TABLE "new_tarjetas" RENAME TO "tarjetas";
CREATE INDEX "tarjetas_id_empleado_idx" ON "tarjetas"("id_empleado");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;

-- CreateIndex
CREATE INDEX "planificaciones_fecha_inicio_idx" ON "planificaciones"("fecha_inicio");

-- CreateIndex
CREATE UNIQUE INDEX "planificaciones_fecha_inicio_numero_version_key" ON "planificaciones"("fecha_inicio", "numero_version");

-- CreateIndex
CREATE INDEX "detalle_planificacion_id_planificacion_idx" ON "detalle_planificacion"("id_planificacion");

-- CreateIndex
CREATE UNIQUE INDEX "dias_nombre_key" ON "dias"("nombre");
