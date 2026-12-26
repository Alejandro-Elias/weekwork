
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('weekwork', {
  obtenerVersion: () => ipcRenderer.invoke('app:version'),

  cerrarAplicacion: () => ipcRenderer.invoke('app:cerrar'),

  iniciarSesion: (password) => ipcRenderer.invoke('sesion:iniciar', password),

  obtenerEmpleados: () => ipcRenderer.invoke('empleados:obtener'),

  crearEmpleado: (datos) => ipcRenderer.invoke('empleados:crear', datos),

  modificarEmpleado: (datos) => ipcRenderer.invoke('empleados:modificar', datos),

  borrarEmpleado: (id) => ipcRenderer.invoke('empleados:borrar', id),

  borrarHorario: (id) => ipcRenderer.invoke('horario:borrar', id),

  crearHorarios: (datos) => ipcRenderer.invoke('horarios:crear', datos),

  obtenerHorarios: (sectorId) => ipcRenderer.invoke('horarios:obtener', sectorId),
  
  obtenerDias: () => ipcRenderer.invoke('dias:obtener'),
  
  obtenerTarjetas: () => ipcRenderer.invoke('tarjetas:obtener'),
  
  moverTarjeta: (idTarjeta, idContenedor) => ipcRenderer.invoke('tarjeta:mover', idTarjeta, idContenedor),
  
  quitarAsignaciones: () => ipcRenderer.invoke('asignaciones:quitar'),

  contarContenedores: () => ipcRenderer.invoke('contenedores:contar'),

  contarContenedoresAsignados: () => ipcRenderer.invoke('contenedoresAsignados:contar'),

  obtenerCantidadtarjetas: () => ipcRenderer.invoke('tarjetas:contar'),

  guardarSemana: (datos) => ipcRenderer.invoke('semana:guardar', datos),

  obtenerHorariosEmpleado: (idEmpleado, fecha, numeroVersion) => ipcRenderer.invoke('HorariosEmpleado:obtener', idEmpleado, fecha, numeroVersion),

  obtenerSemanaCompleta: ( fecha, numeroVersion, sectorId) => ipcRenderer.invoke('semanaCompleta:obtener', fecha, numeroVersion, sectorId),

  obtenerSectores: () => ipcRenderer.invoke('sectores:obtener'),

});
