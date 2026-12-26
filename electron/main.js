import { app, BrowserWindow, ipcMain } from 'electron';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PrismaClient } from '../generated/prisma/client.ts';
import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3';
import { cargarSeed } from '../prisma/seed.js';
import {
  obtenerEmpleados,
  crearEmpleado,
  modificarEmpleado,
  borrarEmpleado,
} from './../controllers/empleadosControllers.js';
import {
  borrarHorario,
  crearHorarios,
  obtenerHorarios,
} from './../controllers/horariosControllers.js';
import { obtenerDias } from './../controllers/diasControllers.js';
import {
  contarContenedores,
  contarContenedoresAsignados,
  moverTarjeta,
  obtenerCantidadTarjetas,
  obtenerTarjetas,
  quitarAsignaciones,
} from '../controllers/dragAndDropController.js';
import {
  guardarSemana,
  obtenerHorariosEmpleado,
  obtenerSemanaCompleta,
} from '../controllers/registroController.js';
import { obtenerSectores } from '../controllers/sectoresController.js';
import {
  inicializarAdministrador,
  iniciarSesion,
  crearAdministrador,
} from '../controllers/administradoresController.js';

let sesionActual = null;

const adapter = new PrismaBetterSqlite3({
  url: 'file:./database/gestion_horarios.db',
});

const prisma = new PrismaClient({ adapter });

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let ventana;
let ventanaLoading;

function crearVentana() {
  ventana = new BrowserWindow({
    width: 1200,
    height: 600,
    minWidth: 1200,
    minHeight: 600,
    backgroundColor: '#0B1420',
    title: 'WeekWork',
    icon: path.join(__dirname, 'icon.png'),
    show: false,
    webPreferences: {
      devTools: true,
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  ventana.maximize();

  ventana.once('ready-to-show', () => {
    ventana.show();

    if (ventanaLoading && !ventanaLoading.isDestroyed()) {
      ventanaLoading.close();
    }
  });

  if (app.isPackaged) {
    ventana.loadFile(path.join(__dirname, '../dist/index.html'));
  } else {
    ventana.loadURL('http://localhost:5173');
  }

  ventana.webContents.on('did-fail-load', (event, codigo, descripcion, url) => {
    console.error('Error al cargar la ventana:', {
      codigo,
      descripcion,
      url,
    });
  });
}

function crearLoading() {
  ventanaLoading = new BrowserWindow({
    width: 900,
    height: 600,
    resizable: false,
    frame: false,
    center: true,
    backgroundColor: '#0B1420',
  });

  return ventanaLoading.loadFile(path.join(__dirname, 'loading.html'));
}

//await prisma.$transaction([
//prisma.horarios_empleados.deleteMany(),
//prisma.empleados_tarjetas.deleteMany(),
//prisma.contenedores.deleteMany(),
//prisma.tarjetas.deleteMany(),
//prisma.horarios.deleteMany(),
//prisma.empleados.deleteMany(),
//]);

app.whenReady().then(async () => {
  ipcMain.handle('app:version', () => app.getVersion());

  ipcMain.handle('app:cerrar', () => {
    app.quit();
  });

  ipcMain.handle('sesion:iniciar', async (event, datos) => {
  try {
    const administrador = await iniciarSesion(prisma, datos);

    sesionActual = administrador;

    return {
      ok: true,
      administrador,
    };
  } catch (error) {
    return {
      ok: false,
      mensaje: error.message || 'Error al iniciar sesión.',
    };
  }
});

  ipcMain.handle('empleados:obtener', async () => {
    return await obtenerEmpleados(prisma);
  });

  ipcMain.handle('empleados:crear', async (event, datos) => {
    return await crearEmpleado(prisma, datos);
  });

  ipcMain.handle('empleados:modificar', async (event, datos) => {
    return await modificarEmpleado(prisma, datos);
  });

  ipcMain.handle('empleados:borrar', async (event, id) => {
    return await borrarEmpleado(prisma, id);
  });

  ipcMain.handle('horario:borrar', async (event, id) => {
    return await borrarHorario(prisma, id);
  });

  ipcMain.handle('horarios:crear', async (event, datos) => {
    return await crearHorarios(prisma, datos);
  });

  ipcMain.handle('horarios:obtener', async (event, sectorId) => {
    return await obtenerHorarios(prisma, sectorId);
  });

  ipcMain.handle('dias:obtener', async () => {
    return await obtenerDias(prisma);
  });

  ipcMain.handle('sectores:obtener', async () => {
    return await obtenerSectores(prisma);
  });

  ipcMain.handle('tarjetas:obtener', async () => {
    return await obtenerTarjetas(prisma);
  });

  ipcMain.handle('tarjeta:mover', async (event, idTarjeta, idContenedor) => {
    return await moverTarjeta(prisma, idTarjeta, idContenedor);
  });

  ipcMain.handle('asignaciones:quitar', async () => {
    return await quitarAsignaciones(prisma);
  });

  ipcMain.handle('contenedores:contar', async () => {
    return await contarContenedores(prisma);
  });

  ipcMain.handle('contenedoresAsignados:contar', async () => {
    return await contarContenedoresAsignados(prisma);
  });

  ipcMain.handle('tarjetas:contar', async () => {
    return await obtenerCantidadTarjetas(prisma);
  });

  ipcMain.handle('semana:guardar', async (event, datos) => {
    return await guardarSemana(prisma, datos);
  });

  ipcMain.handle(
    'HorariosEmpleado:obtener',
    async (event, idEmpleado, fecha, numeroVersion) => {
      return await obtenerHorariosEmpleado(
        prisma,
        idEmpleado,
        fecha,
        numeroVersion,
      );
    },
  );

  ipcMain.handle(
    'semanaCompleta:obtener',
    async (event, fecha, numeroVersion, sectorId) => {
      return await obtenerSemanaCompleta(
        prisma,
        fecha,
        numeroVersion,
        sectorId,
      );
    },
  );

  if (process.argv.includes('--seed')) {
    try {
      await cargarSeed(prisma);
    } catch (error) {
      console.error('Error al ejecutar el seed:', error);
    } finally {
      await prisma.$disconnect();
      app.quit();
    }

    return;
  }

  await crearLoading();
  await new Promise((resolve) => setTimeout(resolve, 1000));
  await prisma.$connect();
  await inicializarAdministrador(prisma);
  crearVentana();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      crearVentana();
    }
  });
});

process.on('unhandledRejection', (reason) => {
  console.error('\n========== PROMESA SIN CAPTURAR ==========');
  console.error(reason);
  console.error(reason?.stack);
  console.error('==========================================\n');
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
