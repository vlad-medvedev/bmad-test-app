# Reviewer Gate — Verification lens

Вопрос: каждое решение, заявленное как технология/версия/интеграция, проверено против веба, кода или стартового шаблона, а не взято из тренировочных данных?

| Решение | Проверка | Результат |
| --- | --- | --- |
| Next.js 16 — Turbopack дефолт для `dev` и `build` | Веб ([Progosling](https://progosling.com/en/dev-digest/2026-02/nextjs-16-turbopack-default), [Next.js Launchpad](https://nextjslaunchpad.com/article/nextjs-turbopack-default-bundler-guide)) | Подтверждено |
| Storybook 10 + `@storybook/react-vite` | Веб ([builder-vite npm](https://www.npmjs.com/package/%40storybook/builder-vite), [Vite builder docs](https://storybook.js.org/docs/10/builders/vite)): линия 10.6.x, `@storybook/builder-vite` — актуальная | Подтверждено; конкретная минорная версия не закреплена в проекте |
| Vite 8 совместим с builder-vite 10 | Веб: builder-vite документирует Vite 5+; Vite 8 в проекте новее | **Не подтверждено** — вынесено в Deferred с условием пересмотра |
| Vitest 5 + Vite 8 | `package.json` проекта | Совместимость установлена самим проектом (тесты зелёные) — подтверждено кодом |
| Sass `loadPaths` в `next.config.ts` | Код проекта | Подтверждено чтением `next.config.ts` и `vitest.config.mts` |
| `@next/bundle-analyzer` ^16.5.1 | `package.json` | Есть зависимость, версия совпадает с Next |
| TanStack Query 5 API (`keepPreviousData`, `getQueriesData`, `setQueriesData`) | Код проекта | Подтверждено кодом `lib/query/tasks.ts` |
| MobX 7 `makeAutoObservable` | Код проекта | Подтверждено `stores/task-filter-store.ts` |

## Findings

- **[high] Версия Storybook не закреплена** (Stack) — в таблице «10.x», но без конретной версии. Линт требует «pinned version» — пройдено только из-за формата «10.x». *Fix:* зафиксировать `^10.6.0` и оставить Deferred-строку про Vite 8.
- **[medium] Совместимость Vite 8 ↔ Storybook 10 не проверена** (Deferred) — отмечено верно, но условие пересмотра «сборка `npm run storybook` на текущем Vite» недостаточно конкретно. *Fix:* условие: если `@storybook/react-vite` 10.x падает на Vite 8, применить Vite 7 до апгрейда Storybook, либо закрепить `@storybook/react-vite` версию, в которой Vite 8 поддержан.
- **[low] `sassOptions.loadPaths` дублируется** — заявлено в AD-9, но не сказано, что `vitest.config.mts` уже содержит его; при AD-9 это четвёртый конфиг-источник. *Fix:* AD-9 добавить `vitest.config.mts`, чтобы «два конфига» стали «три конфига».

## Verdict

Все технологические утверждения подтверждены вебом или кодом, кроме совместимости Storybook 10 ↔ Vite 8 — она вынесена в Deferred корректно.
