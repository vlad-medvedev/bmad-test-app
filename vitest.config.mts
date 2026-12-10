import path from "node:path";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

/**
 * Vitest работает на Vite: тот же резолвер алиасов, те же SCSS-модули.
 * Next.js при этом остаётся сборщиком приложения.
 */
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "src"),
    },
  },
  css: {
    preprocessorOptions: {
      scss: {
        loadPaths: [path.resolve(import.meta.dirname, "src/styles")],
      },
    },
  },
  test: {
    environment: "jsdom",
    // worker_threads вместо форков: быстрее стартует и работает в песочницах,
    // где дочерним процессам запрещено открывать пайпы.
    pool: "threads",
    setupFiles: ["./vitest.setup.ts"],
    include: ["src/**/*.test.{ts,tsx}"],
    restoreMocks: true,
    coverage: {
      provider: "v8",
      reporter: ["text", "html"],
      include: ["src/**/*.{ts,tsx}"],
      exclude: [
        "src/**/*.d.ts",
        "src/app/**/layout.tsx",
        "src/app/**/page.tsx",
        "src/app/api/**",
        "src/server/**",
      ],
    },
  },
});
