import { create } from 'zustand';

export const useActualizarStore = create((set) => ({
  actualizar: false,
  setActualizar: (actualizar) => set({ actualizar }),
}));
