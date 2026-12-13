-- CreateTable
CREATE TABLE "administradores" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "nombre" TEXT NOT NULL,
    "password_hash" TEXT NOT NULL,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "auditoria" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "id_administrador" INTEGER NOT NULL,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    CONSTRAINT "auditoria_id_administrador_fkey" FOREIGN KEY ("id_administrador") REFERENCES "administradores" ("id") ON DELETE NO ACTION ON UPDATE NO ACTION
);

-- CreateTable
CREATE TABLE "dias" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "nombre" TEXT NOT NULL,
    "orden" INTEGER NOT NULL,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "empleados" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "nombre" TEXT NOT NULL,
    "horasSemanales" INTEGER NOT NULL DEFAULT 0,
    "modulos" INTEGER NOT NULL,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "tarjetas" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "empleados_tarjetas" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "id_empleado" INTEGER NOT NULL,
    "id_tarjeta" INTEGER NOT NULL,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    CONSTRAINT "empleados_tarjetas_id_tarjeta_fkey" FOREIGN KEY ("id_tarjeta") REFERENCES "tarjetas" ("id") ON DELETE NO ACTION ON UPDATE NO ACTION,
    CONSTRAINT "empleados_tarjetas_id_empleado_fkey" FOREIGN KEY ("id_empleado") REFERENCES "empleados" ("id") ON DELETE NO ACTION ON UPDATE NO ACTION
);

-- CreateTable
CREATE TABLE "horarios" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "horarioEntrada" TEXT NOT NULL,
    "horarioSalida" TEXT NOT NULL,
    "id_dia" INTEGER NOT NULL,
    "cantidadEmpleados" INTEGER NOT NULL,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    CONSTRAINT "horarios_id_dia_fkey" FOREIGN KEY ("id_dia") REFERENCES "dias" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "contenedores" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "id_horario" INTEGER NOT NULL,
    "id_tarjeta" INTEGER,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    CONSTRAINT "contenedores_id_horario_fkey" FOREIGN KEY ("id_horario") REFERENCES "horarios" ("id") ON DELETE NO ACTION ON UPDATE NO ACTION,
    CONSTRAINT "contenedores_id_tarjeta_fkey" FOREIGN KEY ("id_tarjeta") REFERENCES "tarjetas" ("id") ON DELETE NO ACTION ON UPDATE NO ACTION
);

-- CreateTable
CREATE TABLE "horarios_empleados" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "id_contenedor" INTEGER NOT NULL,
    "id_empleado" INTEGER NOT NULL,
    "id_semana" INTEGER NOT NULL,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    CONSTRAINT "horarios_empleados_id_contenedor_fkey" FOREIGN KEY ("id_contenedor") REFERENCES "contenedores" ("id") ON DELETE NO ACTION ON UPDATE NO ACTION,
    CONSTRAINT "horarios_empleados_id_empleado_fkey" FOREIGN KEY ("id_empleado") REFERENCES "empleados" ("id") ON DELETE NO ACTION ON UPDATE NO ACTION,
    CONSTRAINT "horarios_empleados_id_semana_fkey" FOREIGN KEY ("id_semana") REFERENCES "semana" ("id") ON DELETE NO ACTION ON UPDATE NO ACTION
);

-- CreateTable
CREATE TABLE "semana" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "numeroSemana" INTEGER NOT NULL,
    "anio" INTEGER NOT NULL,
    "registro" TEXT,
    "fechaInicio" TEXT NOT NULL,
    "fechaFin" TEXT NOT NULL,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL
);

-- CreateIndex
CREATE UNIQUE INDEX "administradores_nombre_key" ON "administradores"("nombre");

-- CreateIndex
CREATE INDEX "auditoria_id_administrador_idx" ON "auditoria"("id_administrador");

-- CreateIndex
CREATE UNIQUE INDEX "dias_orden_key" ON "dias"("orden");

-- CreateIndex
CREATE UNIQUE INDEX "empleados_tarjetas_id_tarjeta_key" ON "empleados_tarjetas"("id_tarjeta");

-- CreateIndex
CREATE INDEX "empleados_tarjetas_id_empleado_idx" ON "empleados_tarjetas"("id_empleado");

-- CreateIndex
CREATE UNIQUE INDEX "contenedores_id_tarjeta_key" ON "contenedores"("id_tarjeta");

-- CreateIndex
CREATE INDEX "horarios_empleados_id_semana_idx" ON "horarios_empleados"("id_semana");

-- CreateIndex
CREATE INDEX "horarios_empleados_id_empleado_idx" ON "horarios_empleados"("id_empleado");

-- CreateIndex
CREATE UNIQUE INDEX "horarios_empleados_id_contenedor_id_semana_key" ON "horarios_empleados"("id_contenedor", "id_semana");

-- CreateIndex
CREATE UNIQUE INDEX "semana_anio_numeroSemana_key" ON "semana"("anio", "numeroSemana");
