
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('weekwork', {
  obtenerVersion: () => ipcRenderer.invoke('app:version'),

  obtenerEmpleados: () => ipcRenderer.invoke('empleados:obtener'),

  crearEmpleado: (datos) => ipcRenderer.invoke('empleados:crear', datos),

  modificarEmpleado: (datos) => ipcRenderer.invoke('empleados:modificar', datos),

  borrarEmpleado: (id) => ipcRenderer.invoke('empleados:borrar', id),

  crearHorarios: (datos) => ipcRenderer.invoke('horarios:crear', datos),

  obtenerHorarios: () => ipcRenderer.invoke('horarios:obtener'),
  
  obtenerDias: () => ipcRenderer.invoke('dias:obtener'),
  
  obtenerTarjetas: () => ipcRenderer.invoke('tarjetas:obtener'),

});
