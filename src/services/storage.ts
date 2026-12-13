import { createJSONStorage, type StateStorage } from 'zustand/middleware';

/** LocalStorage pode estar bloqueado; nesse caso os dados vivem só na memória. */
function safeStorage(getStore: () => Storage): StateStorage {
  const memory = new Map<string, string>();
  return {
    getItem: (key) => {
      try {
        return getStore().getItem(key) ?? memory.get(key) ?? null;
      } catch {
        return memory.get(key) ?? null;
      }
    },
    setItem: (key, value) => {
      memory.set(key, value);
      try {
        getStore().setItem(key, value);
      } catch {
        /* cota excedida ou armazenamento bloqueado */
      }
    },
    removeItem: (key) => {
      memory.delete(key);
      try {
        getStore().removeItem(key);
      } catch {
        /* idem */
      }
    },
  };
}

export const persistent = createJSONStorage(() => safeStorage(() => window.localStorage));
export const perTab = createJSONStorage(() => safeStorage(() => window.sessionStorage));
