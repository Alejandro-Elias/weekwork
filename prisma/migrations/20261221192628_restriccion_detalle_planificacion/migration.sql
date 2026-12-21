/*
  Warnings:

  - A unique constraint covering the columns `[id_planificacion,nombre_empleado,fecha,horario_entrada,horario_salida]` on the table `detalle_planificacion` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "detalle_planificacion_id_planificacion_nombre_empleado_fecha_horario_entrada_horario_salida_key" ON "detalle_planificacion"("id_planificacion", "nombre_empleado", "fecha", "horario_entrada", "horario_salida");
