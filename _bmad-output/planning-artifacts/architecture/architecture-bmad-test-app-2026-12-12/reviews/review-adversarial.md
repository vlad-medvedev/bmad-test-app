# Reviewer Gate — Adversarial lens

Метод: построить две единицы на уровень ниже, каждая соблюдает все AD буквально, но вместе они строят несовместимое.

## Найденные пары

### Hole 1 — Две единицы сами решают, как читать данные

Unit A: `components/tasks/task-list.tsx` вызывает `useTasks({})` и считает `total = data.items.length`.
Unit B: `components/tasks/task-filters.tsx` получает `resultCount` сверху.

Оба соблюдают AD-2 (в MobX нет серверных данных), AD-6 (используют `useTasks`). Итог: два рендера — разные `total`, и тот же экран показывает разное. AD-2 говорит «total не копируется в MobX», но не говорит, кто владеет подпиской.

**Fix:** AD-2 дополнить: **хук вызывается в компоненте-владельце состояния (TaskBoard), а дочерние компоненты получают данные и колбэки пропсами**. Это же правило уже соблюдено в коде (`task-board.tsx` вызывает `useTasks`, `task-list.tsx` — нет), но AD его не выражает.

### Hole 2 — Оптимистичный апдейт с разными снимками

Unit A: `useUpdateTask` на `/tasks` — оптимистично, снимок.
Unit B: `useCreateTask` на `/dashboard/recent-activity` — создаёт и инвалидирует.

Оба соблюдают AD-3. Но `recent-activity` держит `["tasks","list",{limit:4,sort:"newest"}]`, а `useUpdateTask` берёт снимок `["tasks","list"]` — то есть в том числе рецентный лист. После создания с `limit:4` снимок `useUpdateTask` может восстановить кэш, которого уже нет. AD-3 говорит «восстановить снимок», но не говорит, какие ключи входят в снимок.

**Fix:** AD-3 уточнить: снимок — результат `getQueriesData({ queryKey: taskKeys.lists() })`, восстановление — `setQueryData` по тем же ключам, что были в снимке, без создания новых.

### Hole 3 — Страницы сами решают, где ставить провайдер

Unit A: `app/dashboard/page.tsx` оборачивает `StatsGrid` в свой `StoreProvider` «на всякий случай».
Unit B: `app/tasks/page.tsx` — нет.

Оба соблюдают парадигму (импорт вниз разрешён). Итог: два `RootStore`, фильтры задач в `tasks` живут в одном, `dashboard` — в другом, и если завтра дашборд начнёт читать фильтры, данные разойдутся.

**Fix:** AD-14 (по рубрике): `StoreProvider` — только в `components/providers.tsx`.

### Hole 4 — Ключи статистики: `stats` дублируется вручную

Unit A: `stats-grid.tsx` использует `useTaskStats()`.
Unit B: `activity-chart.tsx` «чтобы не зависеть от провайдера» вручную зовёт `useQuery({ queryKey: ["stats"], queryFn: tasksApi.stats })`.

Оба соблюдают AD-6? AD-6 говорит: ключи объявлены в `taskKeys`; B нарушает. Но AD-6 не говорит, что `useQuery` напрямую запрещён в `components/`.

**Fix:** AD-6 дополнить: компоненты не вызывают `useQuery` / `useMutation` напрямую — только хуки `lib/query`.

### Hole 5 — Ошибка сети на `fetch` без статуса

Unit A: `tasksApi.list` — `request()` бросает `ApiError`.
Unit B: `tasksApi.remove` — бросает `ApiError` без тела, текст синтезируется.

Оба соблюдают AD-12 (у сервера `{ error }` и статусы). Но UI, показывающий `ApiError.message`, получает разный формат: на DELETE — синтетический текст.

**Fix:** AD-12 дополнить: DELETE при ошибке возвращает тело `{ error }`, а клиент читает тело как для остальных методов.

### Hole 6 — Дефолт `sort` расходится в трёх местах

Unit A: `TaskFilterStore` дефолт `newest`.
Unit B: `/api/tasks` route: `pick(...) ?? "newest"`.
Unit C: `buildTasksPath`: `if (query.sort && query.sort !== "newest")`.

Оба сторы и маршрут соблюдают AD-11 (типы из `types`). Но правило «дефолт не сериализуется» не закреплено — при смене дефолта в одном месте URL и кэш-ключ разойдутся.

**Fix:** AD-6 дополнить: дефолтные значения фильтров не попадают в URL — это контракт `buildTasksPath`; менять дефолты только в `types` (`TaskSort` + `DEFAULT_TASK_QUERY`).

## Свод

Шесть дыр; две — critical по правилу «две единицы, обе легальны, обе ломают». Все закрываются дополнением AD-2, AD-3, AD-6, AD-12 и новым AD-14.
