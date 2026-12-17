# Ретроспектива Epic 3 — Обзор и примитивы

Дата: 2026-12-13. Статус: partially done — 3.1 закрыта, 3.2 в `review`.

## Что изменилось в коде

| Файл | Изменение | AD / FR |
| --- | --- | --- |
| `src/app/page.test.tsx` | новый — ссылки на все экраны и рассказ о стеке | FR-8 |
| `.storybook/main.ts` | конфиг Storybook на `@storybook/react-vite`, `src/styles` в `loadPaths` | AD-9, AD-10 |
| `.storybook/preview.ts` | минимальный preview | AD-10 |
| `src/components/ui/button.stories.tsx` | 7 стори: варианты, размеры, загрузка, disabled | FR-9 |
| `src/components/ui/badge.stories.tsx` | 6 стори: все тона + точка | FR-9 |
| `src/types/storybook.d.ts` | временные типы-стабы, пока пакет не установлен | — |
| `src/components/ui/stories.test.tsx` | смоук примитивов вместо рантайма Storybook | FR-9 |
| `package.json` | `storybook`, `@storybook/react-vite`, скрипты | AD-10 |
| `tsconfig.json` | исключены каталоги-снапшоты рендера | — |
| `eslint.config.mjs` | `storybook-static/**`, отключение unused-vars в `.d.ts` | — |
| `.gitignore` | `storybook-static/` | — |

## Вопросы ретроспективы (SM-3): решения, которые изменил документ

1. **AD-9 заставил продублировать `loadPaths` в третий конфиг.** Без документа конфигурация Storybook, скорее всего, не получила бы SCSS-токенов вовсе — стори собрались бы в приложении, но не в Storybook.
2. **AD-10 определил место стори** (`components/ui/*.stories.tsx`, не отдельная папка) — иначе новые примитивы начали бы появляться «где-то рядом».

## Что не удалось

**3.2 заблокирована окружением, а не кодом.** `npm install` в песочнице DSH не может писать в npm-кэш:

```
npm error The operation was rejected by your operating system.
```

Поэтому `storybook` и `@storybook/react-vite` объявлены в `package.json`, но не установлены. конфиг, стори и временные типы-стабы готовы и проходят `typecheck`. Как только `npm install` выполнится вне песочницы — `npm run storybook` должен подняться.

**Риск, выявленный заранее:** Storybook 10 с `@storybook/react-vite` на Vite 8 не проверен. Если не соберётся — условие пересмотра из Deferred спайна: откат Vite до 7 либо закрепление версии Storybook с поддержкой Vite 8. Эта проверка — первый шаг 3.2 после установки.

## Действия перед закрытием 3.2

1. Выполнить `npm install` вне песочницы агента.
2. `npm run storybook` — проверить совместимость Storybook 10 ↔ Vite 8.
3. При падении — применить условие пересмотра из `ARCHITECTURE-SPINE.md` (Deferred).
4. После проверки — удалить `src/types/storybook.d.ts`: настоящие типы перекроют его.
