import { create } from 'zustand';

export const useEmpleadosStore = create((set) => ({
  empleados: [],
  setEmpleados: (empleados) => set({ empleados }),
}));

export const useEmpleadoIdStore = create((set) => ({
  idEmpleado: 0,
  setIdEmpleado: (idEmpleado) => set({ idEmpleado })
}))

export const useHorarioEmpleadoStore = create((set) => ({
  horarioEmpleado: [],
  setHorarioEmpleado: (horarioEmpleado) => set({ horarioEmpleado })
}))