import { QueryClient } from "@tanstack/react-query";

/**
 * Один QueryClient на клиентское дерево. staleTime спокойно переживает
 * навигацию между страницами, retry ограничен, чтобы тесты и dev не висели.
 */
export function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        gcTime: 5 * 60_000,
        retry: 1,
        refetchOnWindowFocus: false,
      },
      mutations: {
        retry: 0,
      },
    },
  });
}
