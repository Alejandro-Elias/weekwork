import { create } from 'zustand';

export const useSectoresStore = create((set) => ({
  sectores: [],
  setSectores: (sectores) => set({ sectores }),
}));
