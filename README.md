# bmad-test-app

Тестовый стенд: собрать и прогнать современный фронтенд-стек целиком и провести проект
через BMAD-цикл (brief → PRD → архитектура → эпики → спринт → реализация).

Приложение — небольшая «лаборатория»: обзор стека, дашборд со статистикой и экран задач
с фильтрами, CRUD и оптимистичными обновлениями.

> **Готов и закрыт.** Прогон BMAD завершён: 5 эпиков, 19 историй, 77 тестов,
> покрытие 87%. Как начать новый проект на базе этой сборки — см.
> [`_bmad-output/STARTER-GUIDE.md`](_bmad-output/STARTER-GUIDE.md).
> Состояние прогона — [`_bmad-output/implementation-artifacts/RUN-STATUS.md`](_bmad-output/implementation-artifacts/RUN-STATUS.md).

## Стек

| Слой | Что используется |
| --- | --- |
| Фреймворк | Next.js 16 (App Router, Turbopack, route handlers) |
| Язык | TypeScript (strict) |
| Стили | SCSS + CSS Modules, дизайн-токены и миксины |
| Клиентское состояние | MobX 7 + mobx-react-lite |
| Серверные данные | TanStack Query 5 (кэш, мутации, оптимистичные обновления) |
| Тесты | Vitest 5 + React Testing Library + jest-dom |
| Сборка | Next.js (Turbopack/Webpack под капотом), Vite как движок Vitest |
| Анализ бандла | @next/bundle-analyzer |

## Команды

```bash
npm run dev            # dev-сервер (http://localhost:3000)
npm run build          # production-сборка
npm start              # запуск собранного приложения
npm run lint           # ESLint
npm run typecheck      # tsc --noEmit
npm test               # Vitest, один прогон
npm run test:watch     # Vitest в watch-режиме
npm run test:coverage  # покрытие (v8, HTML в ./coverage)
npm run analyze        # сборка + treemap бандла
```

## Структура

```
src/
├─ app/                     # маршруты App Router
│  ├─ page.tsx              # обзор стека
│  ├─ dashboard/            # статистика + ленивый график
│  ├─ tasks/                # доска задач
│  ├─ lab/                  # приёмы оптимизации, ленивый импорт по клику
│  └─ api/                  # route handlers: tasks, stats
├─ components/              # ui-примитивы, layout, фичи
├─ lib/
│  ├─ api/                  # типизированный клиент API + сериализация фильтров
│  ├─ query/                # QueryClient и хуки React Query
│  └─ hooks/                # useDebouncedValue
├─ server/task-store.ts     # in-memory «БД» для демо
├─ stores/                  # MobX: RootStore, TaskFilterStore, провайдер
├─ styles/                  # SCSS-токены и брейкпоинты
└─ types/                   # доменные типы
```

## Границы состояния

- **MobX** — состояние взаимодействия: поиск, выбранные фильтры, сортировка, локальные
  переключатели. Ничего, что приходит с сервера, в сторах не дублируется.
- **React Query** — всё, что приходит из API: списки, статистика, мутации. Ключ запроса
  строится из фильтров (`["tasks", "list", { … }]`), поэтому смена фильтра — это новый
  кэш-ключ, а `placeholderData: keepPreviousData` не даёт списку мигать.

## Производительность

- Разделение по маршрутам: каждая страница — собственный чанк.
- `next/dynamic` для графика на дашборде (свой скелетон загрузки).
- Ленивый `import()` тяжёлого демо-модуля на `/lab` — только по клику.
- `staleTime` 30 c и `gcTime` 5 мин в QueryClient, точечная инвалидация кэша.
- `next/font` с сабсетами latin+cyrillic, `next/image` с avif/webp.
- `npm run build` и фиксация размера — см. раздел «Размер бандла».

## Тесты

77 тестов в 24 файлах: стор фильтров, карточка и список задач, панель фильтров, форма,
клиент API, дашборд (сводка, график, последние задачи), лаборатория и её приёмы,
примитивы, layout и обзор. Запуск в `jsdom`, SCSS-модули обрабатывает Vite.

**Порог покрытия.** Покрытие строк по `src/**` не ниже **70%**; порог задан в
`vitest.config.mts` (`coverage.thresholds.lines`) и роняет `npm run test:coverage`,
а не просто пишется в отчёт.

## Размер бандла

First load JS фиксируется здесь после каждой прод-сборки; порог сборкой не проверяется,
цифра сравнивается вручную при изменениях, влияющих на чанки.

**Запись от 2026-12-13**, подтверждена по `next analyze --output` (Story 5.3).
`npm run build`, Next.js 16.5.1, Turbopack, production.

| Часть бандла | Файлов | Размер | Gzip |
| --- | --- | ---: | ---: |
| `rootMainFiles` — общий стартовый бандл | 5 | **434.6 KB** | **130.2 KB** |
| чанки маршрутов (не в старте) | 9 | 271.9 KB | — |
| CSS (3 файла) | 3 | 22.6 KB | — |

Стартовый бандл — это `rootMainFiles` из `.next/build-manifest.json` (снято из
чистой сборки; совпадает с клиентскими цифрами анализатора выше):
`0rv3z29efv-iz.js` (224.2 KB, React) + `2ad5ykghqlho0.js` (166.9 KB) +
`2mq-pu4_mzyzw.js` (28.1 KB) + `turbopack-2lihmh2pdnr2x.js` (10.3 KB) +
`3b2e2hlmp0878.js` (5.2 KB).

**Как снять.** Next.js 16 на Turbopack **не печатает** таблицу First Load JS и не
поддерживает `@next/bundle-analyzer`:

```
The Next Bundle Analyzer is not compatible with Turbopack builds, no report will be generated.
```

Поэтому цифра снимается прямо из `.next/`:

```bash
npm run build
node -e "const fs=require('fs'),path=require('path'),zlib=require('zlib');const m=require('./.next/build-manifest.json');let raw=0,gz=0;for(const f of m.rootMainFiles){const b=fs.readFileSync(path.join('.next',f));raw+=b.length;gz+=zlib.gzipSync(b,{level:9}).length;}console.log((raw/1024).toFixed(1),'KB raw,',(gz/1024).toFixed(1),'KB gz');"
```

### Анализатор бандла

Next.js 16 на Turbopack **не поддерживает** `@next/bundle-analyzer` (плагин webpack):
сборка проходит, отчёта нет. Используется встроенный **Next.js Bundle Analyzer**
(доступен с 16.1), который читает граф модулей Turbopack:

```bash
npm run analyze           # интерактивный анализатор, http://localhost:4000
npm run analyze:report    # только файлы, без сервера: .next/diagnostics/analyze
```

`npm run analyze:report` удобно для сравнения до/после: результат — статический файл,
который можно сохранить и открыть позже.

**Запись по маршрутам** (`next analyze --output`, 2026-12-13). Колонка «клиент» —
то, что скачивает браузер; «всего» включает серверный бандл.

| Маршрут | Всего | Gzip | Клиент | Клиент gzip |
| --- | ---: | ---: | ---: | ---: |
| `/` | 2 744 KB | 1 011 KB | 801 KB | 395 KB |
| `/dashboard` | 2 798 KB | 1 035 KB | 834 KB | 410 KB |
| `/lab` | 2 761 KB | 1 018 KB | 815 KB | 401 KB |
| `/tasks` | 2 814 KB | 1 040 KB | 843 KB | 413 KB |

## Storybook

`npm run storybook` поднимает Storybook 10.6.10 на Vite 8.4.2 — совместимость
подтверждена (`@storybook/react-vite` объявляет `peer vite "^5 || ^6 || ^7 || ^8"`).
Стори Button и Badge лежат рядом с примитивами в `src/components/ui/*.stories.tsx`;
SCSS-токены резолвятся через тот же `src/styles`, что в `next.config.ts`
и `vitest.config.mts`.

В песочнице агента `storybook build` падает на `spawn EPERM` в `esbuild`
(дочерний процесс); вне песочницы команда работает штатно.

## BMAD

Планировочные артефакты лежат в `_bmad-output/` и версионируются вместе с кодом.
Текущий шаг методологии — в `_bmad-output/planning-artifacts/`.
