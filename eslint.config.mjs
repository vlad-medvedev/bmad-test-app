import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Сгенерированные отчёты покрытия (артефакт, не исходники):
    "coverage/**",
    // storybook-static — сборочный артефакт Storybook
    "storybook-static/**",
  ]),
  {
    // `.d.ts`-стабы (например, временная замена типов Storybook):
    // параметры типа в них нужны для совместимости сигнатур, но не читаются.
    files: ["**/*.d.ts"],
    rules: {
      "@typescript-eslint/no-unused-vars": "off",
    },
  },
]);

export default eslintConfig;
