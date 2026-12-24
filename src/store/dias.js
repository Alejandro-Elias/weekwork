import { create } from 'zustand';

export const useDiasStore = create((set) => ({
  dias: [],
  setDias: (dias) => set({ dias }),
}));
