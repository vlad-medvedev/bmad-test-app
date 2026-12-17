---
name: 'bmad-test-app'
type: architecture-spine
purpose: build-substrate
altitude: feature
paradigm: 'layered-by-type (app → components | stores | lib → server | types)'
scope: 'Весь стенд: 4 экрана, 3 API-маршрута, 12 FR; инварианты для новой работы поверх существующего кода.'
status: final
created: '2026-12-12'
updated: '2026-12-12'
binds: ['FR-1', 'FR-2', 'FR-3', 'FR-4', 'FR-5', 'FR-6', 'FR-7', 'FR-8', 'FR-9', 'FR-10', 'FR-11', 'FR-12']
sources: ['_bmad-output/planning-artifacts/prds/prd-bmad-test-app-2026-12-12/prd.md', '_bmad-output/planning-artifacts/briefs/brief-bmad-test-app-2026-12-10/brief.md']
companions: []
---

# Architecture Spine — bmad-test-app

## Design Paradigm

**Слои по типу.** Зависимость направлена вниз и только вниз: `app` → `components` | `stores` | `lib` → `server` | `types`. `types` не зависит ни от кого. `server` не знает клиентских слоёв. Feature-sliced и гибрид отвергнуты: четырём экранам не нужна структура тяжелее кода.

```mermaid
flowchart TD
  app["app/ — маршруты, route handlers"] --> components["components/ — UI"]
  app --> stores["stores/ — MobX"]
  app --> lib["lib/ — api, query, hooks"]
  components --> stores
  components --> lib
  components --> types["types/ — контракт"]
  stores --> types
  lib --> types
  server["server/ — in-memory store"] --> types
  app -.route handler.-> server
```

Запрещено: `types` → что-либо; `server` → `components` / `stores` / `lib`; `stores` → `lib/query`; `lib/api` → `stores` / `components`.

## Invariants & Rules

### AD-1 — Единственный прод-сборщик — Next.js (Turbopack)

- **Binds:** `all`, FR-10, FR-9
- **Prevents:** два прод-бандла и расхождение между тем, что видит пользователь, и тем, что проверяют тесты.
- **Rule:** прод-сборку выполняет только `next build` (Turbopack в Next.js 16 — дефолт). Vite используется исключительно как движок Vitest и Storybook; webpack-конфиг не вводится. `[ADOPTED]`

### AD-2 — Граница состояния: MobX — взаимодействие, React Query — серверные данные

- **Binds:** FR-1, FR-2, FR-3, FR-4, FR-5, FR-12
- **Prevents:** два владельца одних данных, устаревший список и откат, конкурирующий с серверной истиной.
- **Rule:** в MobX допустимо только состояние, которое разделяют два и более компонента, и оно никогда не приходит с сервера — сейчас это исключительно фильтры задач (`TaskFilterStore`). Всё серверное живёт только в кэше React Query и читается через хуки `lib/query`. Локальный временный стейт (поля формы, открыто/закрыто) — `useState` компонента, не MobX. `total` из ответа в MobX не копируется; «обновляем…» — это `isFetching`.
- **Кто вызывает хук:** хук данных вызывается один раз в компоненте-владельце экрана (`TaskBoard` для `/tasks`, `DashboardPage`-уровень для `/dashboard`); дочерние компоненты получают данные и колбэки пропсами. Два независимых запроса за одним экраном — нарушение AD.
- **Проекция фильтров:** `queryParams` собирается заново из полей стора при каждом чтении и не кэшируется; маппинг «поля стора → `TaskQuery`» живёт только в `task-filter-store.ts`. `[ADOPTED]`

### AD-3 — Мутация принадлежит хуку, откат — его контекст; компонент только показывает ошибку

- **Binds:** FR-1, FR-4
- **Prevents:** откат, выполняемый компонентом параллельно с кэшем, и потеря снимка при повторной мутации.
- **Rule:** любой оптимистичный апдейт следует шаблону `useUpdateTask`: `onMutate` отменяет запросы, сохраняет снимок и пишет оптимистичное значение; `onError` восстанавливает снимок; `onSettled` инвалидирует. Компонент **не** восстанавливает состояние и **не** вызывает `setQueryData` — он читает только `isPending` / `isError` / `error`.
- **Границы снимка:** снимок берётся через `getQueriesData({ queryKey: taskKeys.lists() })` и восстанавливается `setQueryData` ровно по тем ключам, что были в снимке. Новые ключи при восстановлении не создаются. `[ADOPTED]`

### AD-4 — Ошибка живёт там, где случилась; UI-примитивы не добавляются

- **Binds:** FR-1, FR-4, FR-5
- **Prevents:** четыре копии одной логики ошибок и тихое расширение набора UI-примитивов.
- **Rule:** ошибка мутации показывается компонентом, который её инициировал, через локальный примитив `components/tasks/task-feedback.tsx`; текст берётся из `ApiError.message`. В `components/ui` в v1 только `Button` и `Badge`. Дашборд ошибки показывает своим способом и на свою задачу — переиспользование с `tasks` не подразумевается.

### AD-5 — Один `QueryClient` на клиентское дерево, конфиг — в `lib/query/query-client.ts`

- **Binds:** FR-3, FR-5, FR-6, FR-11
- **Prevents:** разные `staleTime` / `retry` у разных экранов и «зелёные тесты при красном приложении».
- **Rule:** `staleTime`, `gcTime`, `retry`, `refetchOnWindowFocus` задаются только в `createQueryClient()`. Тесты создают собственный клиент с `retry: 0` через `StoreProvider` + свой `QueryClient`. Серверная предзагрузка запросов не вводится: `QueryClient` создаётся на клиенте в `useState`, dehydrated state не используется — это ограничение стенда, а не временное решение. `[ADOPTED]`

### AD-6 — Ключи запросов — единственный контракт кэша

- **Binds:** FR-1, FR-3, FR-5, FR-6
- **Prevents:** инвалидация, которая не срабатывает, и кэш, в котором живут данные под чужим ключом.
- **Rule:** ключи объявлены только в `taskKeys` (`lib/query/tasks.ts`). Список — `["tasks","list",query]`; статистика — `["tasks","stats"]`. Импровизированные массивы ключей в компонентах запрещены. Компоненты **не вызывают** `useQuery` / `useMutation` / `useQueryClient` напрямую — только хуки из `lib/query`; префиксная инвалидация и ручной `getQueriesData` живут исключительно внутри `lib/query`.
- **Дефолты:** значения фильтров по умолчанию (`all`, `newest`) не попадают в URL и в кэш-ключ; это контракт `buildTasksPath`. Менять дефолты только в одном месте — `types/task.ts`. `[ADOPTED]`

### AD-7 — Сеть в тестах подменяется на границе `fetch`

- **Binds:** FR-11
- **Prevents:** тесты, завязанные на MSW-хендлеры, и два разных способа мокать сеть.
- **Rule:** сеть подменяется только `vi.stubGlobal("fetch", …)`; MSW не вводится. Тесты не копируют URL-строки — они спрашивают `buildTasksPath(query)`. `[ADOPTED]`

### AD-8 — Порог покрытия — часть сборки, не отчёт

- **Binds:** FR-11, SM-2
- **Prevents:** покрытие, которое падает до нуля незаметно, и «зелёный» прогон без тестов.
- **Rule:** `vitest.config.mts` задаёт `coverage.thresholds.lines = 70` для `src/**` без сужения по папкам; `npm run test:coverage` падает при провале. Исключения из покрытия — только `*.d.ts`, `app/**/layout.tsx`, `app/**/page.tsx`, `app/api/**`, `server/**` (как сейчас).

### AD-9 — SCSS: `src/styles` — единственный `loadPaths`

- **Binds:** FR-9, FR-12
- **Prevents:** стори, падающие на `@use "tokens"` при зелёном приложении.
- **Rule:** `sassOptions.loadPaths` указывает на `src/styles` во всех конфигах, которые компилируют SCSS, — `next.config.ts`, `vitest.config.mts` и `.storybook/main.ts` — и больше никуда. Относительные пути к токенам в `.scss` не пишутся. `[ADOPTED]`

### AD-10 — Storybook живёт на Vite, отдельно от прод-сборки

- **Binds:** FR-9
- **Prevents:** Storybook, встраивающийся в `next build`, и стори, расходящиеся с реальным рендером.
- **Rule:** Storybook 10 с `@storybook/react-vite`; конфиг в `.storybook/`; стори рядом с примитивами (`*.stories.tsx`). В `next build` Storybook не участвует.

### AD-11 — `types` — единственный общий контракт

- **Binds:** `all`, FR-12
- **Prevents:** дублированные формы данных на клиенте и сервере и дрейф `TaskQuery` между UI и route handler.
- **Rule:** доменные типы, метки и перечисления объявлены только в `src/types/task.ts`; route handlers, клиент API и сторы импортируют их оттуда. Поля, добавленные в один слой, обязаны быть объявлены здесь же. `[ADOPTED]`

### AD-12 — Route handlers валидируют на границе и возвращают типизированную ошибку

- **Binds:** FR-2, FR-3, FR-4
- **Prevents:** мусор, доходящий до серверного стора, и ошибки без текста для UI.
- **Rule:** route handler проверяет вход (статусы, приоритеты, длину названия), отвечает `4xx` с телом `{ error: string }` и `2xx` с доменным типом. Клиент превращает не-2xx в `ApiError`; UI показывает `ApiError.message`. Правило закреплено существующим кодом. `DELETE` при ошибке возвращает то же тело `{ error }`, а клиент читает его так же, как у остальных методов. `[ADOPTED]`

### AD-13 — Демо-специфика не выходит из демо-модулей

- **Binds:** FR-12, UJ-1
- **Prevents:** перенос стенда в боевой проект вместе с фиктивными темами лаборатории.
- **Rule:** сид задач и серверное состояние — только в `src/server/`; тексты лаборатории — только в `src/components/lab/`. В `lib/`, `stores/`, `types/`, `components/ui/` нет демо-данных, моков и упоминаний стенда. `[ADOPTED]`

### AD-14 — `StoreProvider` ставится один раз, в корне

- **Binds:** FR-3, FR-12
- **Prevents:** два `RootStore` на одной странице и расхождение фильтров, если завтра дашборд начнёт их читать.
- **Rule:** `StoreProvider` монтируется только в `components/providers.tsx` (корневой layout). Страницы и компоненты его не оборачивают. Тесты создают собственный `RootStore` и передают его в `StoreProvider` явно. `[ADOPTED]`

## Consistency Conventions

| Concern | Convention |
| --- | --- |
| Naming (entities, files, interfaces) | файлы `kebab-case`; компоненты `PascalCase` в файле; хуки `use*` в `lib/query`; сторы `*Store` в `stores/`; тесты рядом с кодом (`*.test.ts(x)`) |
| Data & formats (ids, dates, error shapes) | `id` — строка (`tsk-<uuid8>`); даты — ISO 8601 строкой; ошибка API — `{ error: string }` + соответствующий HTTP-статус |
| State & cross-cutting | серверное — только React Query; взаимодействие — только MobX (сейчас фильтры); локальное — `useState`; конфиг клиента — `lib/query/query-client.ts`; конфиг сборки — `next.config.ts` / `vitest.config.mts` / `.storybook/main.ts` |

## Stack

| Name | Version |
| --- | --- |
| Next.js (Turbopack) | 16.5.1 |
| React / React DOM | 19.3.1 |
| TypeScript | 5 (strict) |
| SCSS (dart-sass) + CSS Modules | ^1.109.0 |
| MobX | ^7.1.8 |
| TanStack Query | ^5.108.7 |
| Vitest | ^5.1.2 |
| Vite | ^8.4.2 |
| Storybook (`@storybook/react-vite`) | ^10.6.0 (не установлен; совместимость с Vite 8 подлежит проверке) |
| @next/bundle-analyzer | ^16.5.1 |

## Structural Seed

```text
src/
├─ app/                  # маршруты и route handlers (тонкий слой)
│  ├─ page.tsx           # /          — обзор
│  ├─ dashboard/         # /dashboard — статистика + динамический график
│  ├─ tasks/             # /tasks     — доска задач
│  ├─ lab/               # /lab       — приёмы оптимизации
│  └─ api/               # tasks, tasks/[id], stats
├─ components/
│  ├─ ui/                # Button, Badge — только они
│  ├─ layout/            # header, footer, page-header
│  ├─ tasks/             # board, filters, form, item, list, badges, feedback
│  ├─ dashboard/         # stats-grid, activity-chart, recent-activity
│  └─ lab/               # lab-lazy-demo, bundle-playground (ленивый чанк)
├─ lib/
│  ├─ api/               # типизированный fetch, buildTasksPath, ApiError
│  ├─ query/             # ключи, хуки, QueryClient
│  └─ hooks/             # useDebouncedValue
├─ stores/               # RootStore, TaskFilterStore, StoreProvider
├─ server/               # in-memory task-store
├─ styles/               # _tokens.scss, _breakpoints.scss
└─ types/                # task.ts — общий контракт
```

Владение данными:

```mermaid
flowchart LR
  ui["components/*"] -->|"useTasks / useTaskStats"| rq["React Query cache"]
  ui -->|"observer + useStore"| mx["TaskFilterStore (MobX)"]
  rq -->|"tasksApi"| rh["/api/tasks, /api/tasks/[id], /api/stats"]
  rh -->|"listTasks / updateTask / getStats"| st["server/task-store.ts"]
  rq -.->|"key: [tasks, list, query]"| rq
```

## Capability → Architecture Map

| Capability / Area | Lives in | Governed by |
| --- | --- | --- |
| FR-1 смена статуса | `components/tasks/task-item.tsx`, `lib/query/tasks.ts` | AD-2, AD-3, AD-6 |
| FR-2 создание задачи | `components/tasks/task-form.tsx`, `lib/query/tasks.ts` | AD-2, AD-3, AD-12 |
| FR-3 фильтры и поиск | `stores/task-filter-store.ts`, `components/tasks/task-filters.tsx` | AD-2, AD-6 |
| FR-4 удаление | `components/tasks/task-item.tsx`, `lib/query/tasks.ts` | AD-3, AD-4 |
| FR-5 сводка | `components/dashboard/stats-grid.tsx`, `/api/stats` | AD-2, AD-5, AD-12 |
| FR-6 ленивый график | `components/dashboard/activity-chart.tsx`, `next/dynamic` | AD-1, AD-5 |
| FR-7 лаборатория | `components/lab/*`, `app/lab/page.tsx` | AD-1, AD-13 |
| FR-8 обзор | `app/page.tsx`, `components/layout/*` | парадигма |
| FR-9 Storybook | `.storybook/`, `components/ui/*.stories.tsx` | AD-9, AD-10 |
| FR-10 сборка и бандл | `next.config.ts`, `README.md`, `npm run analyze` | AD-1 |
| FR-11 тесты и покрытие | `vitest.config.mts`, `*.test.ts(x)` | AD-5, AD-7, AD-8 |
| FR-12 переносимость | `lib/`, `stores/`, `types/`, `components/ui/` | AD-2, AD-11, AD-13 |

## Deferred

- **Сериализация фильтров в URL** — в v1 не нужна; цена (разбор и валидация на сервере) не оправдана. Пересмотреть при появлении шеринга ссылок.
- **Глобальный стор уведомлений** — отвергнут (AD-4). Пересмотреть, когда ошибок станет больше двух мест.
- **Переиспользуемый примитив уведомления** в `components/ui/` — запрещён правилом «только Button и Badge». Пересмотреть при росте числа примитивов.
- **Детальный экран задачи и состояние выбора** — v1 не требует; при появлении — отдельный AD о выборе в MobX.
- **Совместимость Storybook 10 с Vite 8** — не проверена до установки. Условие пересмотра: если `npm run storybook` падает на Vite 8, временно откатить Vite до 7, либо закрепить `@storybook/react-vite`, в которой поддержан Vite 8.
- **Централизованный формат дат/локали** — `toLocaleDateString("ru-RU")` допустим, пока локализация не стала задачей.
- **AD-5 не покрывает SSR/сериализацию** — стенд не использует серверную предзагрузку запросов (нет dehydrated state); `QueryClient` создаётся на клиенте в `useState`. Записано в AD-5 как ограничение.
- **Деплой в v1 не вводится:** стенд живёт на `next dev` / `npm start`; окружений, провайдеров и CI нет.
