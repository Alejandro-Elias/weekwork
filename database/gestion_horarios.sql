---------------------------------------------------
---               administradores               ---
---------------------------------------------------
CREATE TABLE administradores ( 
	id                   INTEGER NOT NULL  PRIMARY KEY AUTOINCREMENT ,
	nombre               TEXT NOT NULL    ,
	password_hash        TEXT NOT NULL    ,
	created_at           TEXT  DEFAULT CURRENT_TIMESTAMP   ,
	updated_at           TEXT  DEFAULT CURRENT_TIMESTAMP   ,
	CONSTRAINT unq_administradores UNIQUE ( nombre )
 );

---------------------------------------------------
---                  auditoria                  ---
---------------------------------------------------
CREATE TABLE auditoria ( 
	id                   INTEGER NOT NULL  PRIMARY KEY AUTOINCREMENT ,
	id_administrador     INTEGER     ,
	registro             TEXT NOT NULL    ,
	created_at           TEXT  DEFAULT CURRENT_TIMESTAMP   ,
	FOREIGN KEY ( id_administrador ) REFERENCES administradores( id )  ,
	CHECK ( json_valid(registro) )
 );

CREATE INDEX idx_auditoria_id_administrador ON auditoria ( id_administrador );

---------------------------------------------------
---                    dias                     ---
---------------------------------------------------
CREATE TABLE dias ( 
	id                   INTEGER NOT NULL  PRIMARY KEY AUTOINCREMENT ,
	nombre               TEXT NOT NULL    ,
	orden                INTEGER NOT NULL    ,
	created_at           TEXT  DEFAULT CURRENT_TIMESTAMP   ,
	updated_at           TEXT  DEFAULT CURRENT_TIMESTAMP   ,
	CONSTRAINT unq_dias_orden UNIQUE ( orden )
 );

---------------------------------------------------
---                  empleados                  ---
---------------------------------------------------
CREATE TABLE empleados ( 
	id                   INTEGER NOT NULL  PRIMARY KEY AUTOINCREMENT ,
	nombre               TEXT NOT NULL    ,
	horasSemanales       INTEGER NOT NULL DEFAULT 0   ,
	modulos              INTEGER NOT NULL    ,
	created_at           TEXT  DEFAULT CURRENT_TIMESTAMP   ,
	updated_at           TEXT  DEFAULT CURRENT_TIMESTAMP   
 );

---------------------------------------------------
---                  horarios                   ---
---------------------------------------------------
CREATE TABLE horarios ( 
	id                   INTEGER NOT NULL  PRIMARY KEY AUTOINCREMENT ,
	horarioEntrada       TEXT NOT NULL    ,
	horarioSalida        TEXT NOT NULL    ,
	created_at           TEXT  DEFAULT CURRENT_TIMESTAMP   ,
	updated_at           TEXT  DEFAULT CURRENT_TIMESTAMP   
 );

---------------------------------------------------
---                   semana                    ---
---------------------------------------------------
CREATE TABLE semana ( 
	id                   INTEGER NOT NULL  PRIMARY KEY AUTOINCREMENT ,
	numeroSemana         INTEGER NOT NULL    ,
	anio                 INTEGER NOT NULL    ,
	registro             TEXT     ,
	fechaInicio          TEXT NOT NULL    ,
	fechaFin             TEXT NOT NULL    ,
	created_at           TEXT  DEFAULT CURRENT_TIMESTAMP   ,
	updated_at           TEXT  DEFAULT CURRENT_TIMESTAMP   ,
	CONSTRAINT uq_semana UNIQUE ( anio, numeroSemana ),
	CHECK ( registro IS NULL OR json_valid(registro) )
 );

---------------------------------------------------
---             horarios_empleados              ---
---------------------------------------------------
CREATE TABLE horarios_empleados ( 
	id                   INTEGER NOT NULL  PRIMARY KEY AUTOINCREMENT ,
	id_horario           INTEGER NOT NULL    ,
	id_empleado          INTEGER NOT NULL    ,
	id_dia               INTEGER NOT NULL    ,
	id_semana            INTEGER NOT NULL    ,
	created_at           TEXT  DEFAULT CURRENT_TIMESTAMP   ,
	updated_at           TEXT  DEFAULT CURRENT_TIMESTAMP   ,
	FOREIGN KEY ( id_horario ) REFERENCES horarios( id )  ,
	FOREIGN KEY ( id_empleado ) REFERENCES empleados( id )  ,
	FOREIGN KEY ( id_dia ) REFERENCES dias( id )  ,
	FOREIGN KEY ( id_semana ) REFERENCES semana( id )  
 );

CREATE INDEX idx_horarios_empleados_id_horario ON horarios_empleados ( id_horario );

CREATE INDEX idx_horarios_empleados_id_empleado ON horarios_empleados ( id_empleado );

CREATE INDEX idx_horarios_empleados_id_dia ON horarios_empleados ( id_dia );

CREATE INDEX idx_horarios_empleados_id_semana ON horarios_empleados ( id_semana );

---------------------------------------------------
---                  tarjetas                   ---
---------------------------------------------------
CREATE TABLE tarjetas ( 
	id                   INTEGER NOT NULL  PRIMARY KEY AUTOINCREMENT ,
	created_at           TEXT  DEFAULT CURRENT_TIMESTAMP   ,
	updated_at           TEXT  DEFAULT CURRENT_TIMESTAMP   
 );

---------------------------------------------------
---                contenedores                 ---
---------------------------------------------------
CREATE TABLE contenedores ( 
	id                   INTEGER NOT NULL  PRIMARY KEY AUTOINCREMENT ,
	id_tarjeta           INTEGER NOT NULL    ,
	created_at           TEXT  DEFAULT CURRENT_TIMESTAMP   ,
	updated_at           TEXT  DEFAULT CURRENT_TIMESTAMP   ,
	CONSTRAINT uq_contenedores_id_tarjeta UNIQUE ( id_tarjeta ),
	FOREIGN KEY ( id_tarjeta ) REFERENCES tarjetas( id )  
 );

---------------------------------------------------
---             empleados_tarjetas              ---
---------------------------------------------------
CREATE TABLE empleados_tarjetas ( 
	id                   INTEGER NOT NULL  PRIMARY KEY AUTOINCREMENT ,
	id_empleado          INTEGER NOT NULL    ,
	id_tarjeta           INTEGER NOT NULL    ,
	created_at           TEXT  DEFAULT CURRENT_TIMESTAMP   ,
	updated_at           TEXT  DEFAULT CURRENT_TIMESTAMP   ,
	CONSTRAINT uq_empleados_tarjetas UNIQUE ( id_empleado, id_tarjeta ),
	FOREIGN KEY ( id_empleado ) REFERENCES empleados( id )  ,
	FOREIGN KEY ( id_tarjeta ) REFERENCES tarjetas( id )  
 );

CREATE INDEX idx_empleados_tarjetas_id_tarjeta ON empleados_tarjetas ( id_tarjeta );

CREATE TRIGGER trg_administradores_updated_at
AFTER UPDATE ON administradores
FOR EACH ROW
WHEN NEW.updated_at = OLD.updated_at
BEGIN
    UPDATE administradores
       SET updated_at = CURRENT_TIMESTAMP
     WHERE id = NEW.id;
END;

CREATE TRIGGER trg_contenedores_updated_at
AFTER UPDATE ON contenedores
FOR EACH ROW
WHEN NEW.updated_at = OLD.updated_at
BEGIN
    UPDATE contenedores
       SET updated_at = CURRENT_TIMESTAMP
     WHERE id = NEW.id;
END;

CREATE TRIGGER trg_dias_updated_at
AFTER UPDATE ON dias
FOR EACH ROW
WHEN NEW.updated_at = OLD.updated_at
BEGIN
    UPDATE dias
       SET updated_at = CURRENT_TIMESTAMP
     WHERE id = NEW.id;
END;

CREATE TRIGGER trg_empleados_tarjetas_updated_at
AFTER UPDATE ON empleados_tarjetas
FOR EACH ROW
WHEN NEW.updated_at = OLD.updated_at
BEGIN
    UPDATE empleados_tarjetas
       SET updated_at = CURRENT_TIMESTAMP
     WHERE id = NEW.id;
END;

CREATE TRIGGER trg_empleados_updated_at
AFTER UPDATE ON empleados
FOR EACH ROW
WHEN NEW.updated_at = OLD.updated_at
BEGIN
    UPDATE empleados
       SET updated_at = CURRENT_TIMESTAMP
     WHERE id = NEW.id;
END;

CREATE TRIGGER trg_horarios_empleados_updated_at
AFTER UPDATE ON horarios_empleados
FOR EACH ROW
WHEN NEW.updated_at = OLD.updated_at
BEGIN
    UPDATE horarios_empleados
       SET updated_at = CURRENT_TIMESTAMP
     WHERE id = NEW.id;
END;

CREATE TRIGGER trg_horarios_updated_at
AFTER UPDATE ON horarios
FOR EACH ROW
WHEN NEW.updated_at = OLD.updated_at
BEGIN
    UPDATE horarios
       SET updated_at = CURRENT_TIMESTAMP
     WHERE id = NEW.id;
END;

CREATE TRIGGER trg_semana_updated_at
AFTER UPDATE ON semana
FOR EACH ROW
WHEN NEW.updated_at = OLD.updated_at
BEGIN
    UPDATE semana
       SET updated_at = CURRENT_TIMESTAMP
     WHERE id = NEW.id;
END;

CREATE TRIGGER trg_tarjetas_updated_at
AFTER UPDATE ON tarjetas
FOR EACH ROW
WHEN NEW.updated_at = OLD.updated_at
BEGIN
    UPDATE tarjetas
       SET updated_at = CURRENT_TIMESTAMP
     WHERE id = NEW.id;
END;

