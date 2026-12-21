/*
  Warnings:

  - A unique constraint covering the columns `[nombre]` on the table `empleados` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "empleados_nombre_key" ON "empleados"("nombre");
