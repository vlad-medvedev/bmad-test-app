# bmad-test-app

Тестовый стенд: собрать и прогнать современный фронтенд-стек целиком и провести проект
через BMAD-цикл (brief → PRD → архитектура → эпики → спринт → реализация).

Приложение — небольшая «лаборатория»: обзор стека, дашборд со статистикой и экран задач
с фильтрами, CRUD и оптимистичными обновлениями.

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
- `npm run analyze` — treemap бандла.

## Тесты

17 тестов в 4 файлах: стор фильтров, карточка задачи, панель фильтров, клиент API.
Запуск в `jsdom`, SCSS-модули обрабатывает Vite.

## BMAD

Планировочные артефакты лежат в `_bmad-output/` и версионируются вместе с кодом.
Текущий шаг методологии — в `_bmad-output/planning-artifacts/`.
