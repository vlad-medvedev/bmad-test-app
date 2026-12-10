"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import { RootStore } from "./root-store";

const StoreContext = createContext<RootStore | null>(null);

interface StoreProviderProps {
  children: ReactNode;
  /** Точка внедрения для тестов: свой экземпляр стора. */
  store?: RootStore;
}

export function StoreProvider({ children, store: initialStore }: StoreProviderProps) {
  const [store] = useState(() => initialStore ?? new RootStore());
  return <StoreContext.Provider value={store}>{children}</StoreContext.Provider>;
}

export function useStore(): RootStore {
  const store = useContext(StoreContext);
  if (!store) {
    throw new Error("useStore должен вызываться внутри <StoreProvider>");
  }
  return store;
}
