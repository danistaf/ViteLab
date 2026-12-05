import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'

export const SETTINGS_STORAGE_KEY = 'vite-explorer:settings'

interface SettingsState {
  /** Sin bloqueos: cualquier usuario puede abrir todas las lecciones */
  noLocks: boolean
  /** Modo presentador: incluye Sin bloqueos y añade notas y atajos */
  presenter: boolean
  /** Texto grande (pensado para proyectar) */
  largeText: boolean
  setNoLocks: (value: boolean) => void
  setPresenter: (value: boolean) => void
  setLargeText: (value: boolean) => void
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      noLocks: false,
      presenter: false,
      largeText: false,
      setNoLocks: (noLocks) => set({ noLocks }),
      setPresenter: (presenter) => set({ presenter }),
      setLargeText: (largeText) => set({ largeText }),
    }),
    {
      name: SETTINGS_STORAGE_KEY,
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({ noLocks: s.noLocks, presenter: s.presenter, largeText: s.largeText }),
    },
  ),
)

/** Navegación libre: Sin bloqueos o modo presentador. */
export const selectFree = (s: SettingsState) => s.noLocks || s.presenter
