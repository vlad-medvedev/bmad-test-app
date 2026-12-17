import path from "node:path";
import type { StorybookConfig } from "@storybook/react-vite";

/**
 * AD-9: `src/styles` — единственный loadPaths. Тот же путь, что в
 * `next.config.ts` и `vitest.config.mts`: иначе стори начнут падать на
 * `@use "tokens"` при зелёном приложении.
 */
const config: StorybookConfig = {
  stories: ["../src/components/ui/**/*.stories.@(ts|tsx)"],
  addons: [],
  framework: {
    name: "@storybook/react-vite",
    options: {},
  },
  viteFinal: async (viteConfig) => ({
    ...viteConfig,
    css: {
      ...viteConfig.css,
      preprocessorOptions: {
        ...viteConfig.css?.preprocessorOptions,
        scss: {
          loadPaths: [path.resolve(process.cwd(), "src/styles")],
        },
      },
    },
  }),
};

export default config;
