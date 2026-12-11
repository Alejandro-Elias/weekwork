import { create } from 'zustand';

export const useEmpleadosStore = create((set) => ({
  empleados: [],
  setEmpleados: (empleados) => set({ empleados }),
}));
