import { create } from 'zustand';

interface GlobalState {
  formLogin: { username?: string; password?: string };
  setFormLogin: (key: string, value: any) => void;
  resetCargaDatosState: () => void;
  resetModulos: () => void;
  resetUserState: () => void;
  resetLocalModulos: () => void;
  user: any;
  setUser: (user: any) => void;
  modulos: any[];
  setFormField: (key: string, value: any) => void;
  priceSuscription: any;
  formData: any;
}

export const useGlobalStore = create<GlobalState>((set) => ({
  formLogin: {},
  setFormLogin: (key, value) => set((state) => ({ formLogin: { ...state.formLogin, [key]: value } })),
  resetCargaDatosState: () => set({ user: null, formLogin: {} }),
  resetModulos: () => set({ modulos: [] }),
  resetUserState: () => set({ user: null, formLogin: {} }),
  resetLocalModulos: () => set({ modulos: [] }),
  user: null,
  setUser: (user) => set({ user }),
  modulos: [],
  setFormField: (key, value) => set((state) => ({ formData: { ...state.formData, [key]: value } })),
  priceSuscription: null,
  formData: {},
}));