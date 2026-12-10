"use client";

import { QueryClientProvider } from "@tanstack/react-query";
import { useState, type ReactNode } from "react";
import { createQueryClient } from "@/lib/query/query-client";
import { StoreProvider } from "@/stores/store-provider";

export function Providers({ children }: { children: ReactNode }) {
  // useState-инициализатор: клиент создаётся один раз на монтирование
  // и не переживает SSR-рендер между запросами.
  const [queryClient] = useState(createQueryClient);

  return (
    <QueryClientProvider client={queryClient}>
      <StoreProvider>{children}</StoreProvider>
    </QueryClientProvider>
  );
}
