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
CREATE TABLE "contenedores" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "id_tarjeta" INTEGER NOT NULL,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    CONSTRAINT "contenedores_id_tarjeta_fkey" FOREIGN KEY ("id_tarjeta") REFERENCES "tarjetas" ("id") ON DELETE NO ACTION ON UPDATE NO ACTION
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
    "dia" TEXT NOT NULL,
    "cantidadEmpleados" INTEGER NOT NULL,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "horarios_empleados" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "id_horario" INTEGER NOT NULL,
    "id_empleado" INTEGER NOT NULL,
    "id_dia" INTEGER NOT NULL,
    "id_semana" INTEGER NOT NULL,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    CONSTRAINT "horarios_empleados_id_semana_fkey" FOREIGN KEY ("id_semana") REFERENCES "semana" ("id") ON DELETE NO ACTION ON UPDATE NO ACTION,
    CONSTRAINT "horarios_empleados_id_dia_fkey" FOREIGN KEY ("id_dia") REFERENCES "dias" ("id") ON DELETE NO ACTION ON UPDATE NO ACTION,
    CONSTRAINT "horarios_empleados_id_empleado_fkey" FOREIGN KEY ("id_empleado") REFERENCES "empleados" ("id") ON DELETE NO ACTION ON UPDATE NO ACTION,
    CONSTRAINT "horarios_empleados_id_horario_fkey" FOREIGN KEY ("id_horario") REFERENCES "horarios" ("id") ON DELETE NO ACTION ON UPDATE NO ACTION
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

-- CreateTable
CREATE TABLE "tarjetas" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL
);

-- CreateIndex
Pragma writable_schema=1;
CREATE UNIQUE INDEX "sqlite_autoindex_administradores_1" ON "administradores"("nombre");
Pragma writable_schema=0;

-- CreateIndex
CREATE INDEX "idx_auditoria_id_administrador" ON "auditoria"("id_administrador");

-- CreateIndex
Pragma writable_schema=1;
CREATE UNIQUE INDEX "sqlite_autoindex_contenedores_1" ON "contenedores"("id_tarjeta");
Pragma writable_schema=0;

-- CreateIndex
Pragma writable_schema=1;
CREATE UNIQUE INDEX "sqlite_autoindex_dias_1" ON "dias"("orden");
Pragma writable_schema=0;

-- CreateIndex
CREATE INDEX "idx_empleados_tarjetas_id_tarjeta" ON "empleados_tarjetas"("id_tarjeta");

-- CreateIndex
Pragma writable_schema=1;
CREATE UNIQUE INDEX "sqlite_autoindex_empleados_tarjetas_1" ON "empleados_tarjetas"("id_empleado", "id_tarjeta");
Pragma writable_schema=0;

-- CreateIndex
CREATE INDEX "idx_horarios_empleados_id_semana" ON "horarios_empleados"("id_semana");

-- CreateIndex
CREATE INDEX "idx_horarios_empleados_id_dia" ON "horarios_empleados"("id_dia");

-- CreateIndex
CREATE INDEX "idx_horarios_empleados_id_empleado" ON "horarios_empleados"("id_empleado");

-- CreateIndex
CREATE INDEX "idx_horarios_empleados_id_horario" ON "horarios_empleados"("id_horario");

-- CreateIndex
CREATE UNIQUE INDEX "horarios_empleados_id_horario_id_empleado_id_dia_id_semana_key" ON "horarios_empleados"("id_horario", "id_empleado", "id_dia", "id_semana");

-- CreateIndex
Pragma writable_schema=1;
CREATE UNIQUE INDEX "sqlite_autoindex_semana_1" ON "semana"("anio", "numeroSemana");
Pragma writable_schema=0;
