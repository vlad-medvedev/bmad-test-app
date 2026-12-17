# Reviewer Gate — ARCHITECTURE-SPINE.md (bmad-test-app)

Ревьюер: последовательный прогон (субагенты в deepseek-harness недоступны). Файлы: `review-verification.md`, `review-adversarial.md`, `review-rubric.md`.

Линт: `lint_spine.py` — 0 находок (плейсхолдеры, дубли `AD`, Binds/Prevents/Rule, версии стека).

## Verdict

Спайн чист механически и покрывает 12 FR, но два AD не предотвращают заявленного: AD-6 не запрещает `invalidateQueries({queryKey: ["tasks"]})` из компонента, и AD-2 разрешает дублирование, которое AD-11 не проверяет для `TaskQuery`. Плюс не определён путь `useStore` вне `StoreProvider` — это известно по коду — и версия Storybook не проверена против Vite 8.

## Rubric walker — good-spine checklist

| Пункт | Вердикт | Замечание |
| --- | --- | --- |
| Правит реальные точки расхождения на уровень ниже | adequate | AD-1/2/3/4/6/11/12 — сильные; AD-5 и AD-10 — операционные, а не предупреждающие |
| Rule исполнимо и реально предотвращает заявленное | adequate | AD-6: «массивы ключей в компонентах запрещены», но `["tasks"]` в `invalidateQueries` в `lib/query` легален — компонент может передать префикс вручную |
| Ничего в Deferred не позволит разойтись | adequate | Deferred «детальный экран задач» содержит молчаливое обещание, что форма выбора появится — без AD-2 ему будет место в MobX |
| Технологии проверены актуальными | adequate | Next 16.5.1 / Turbopack подтверждён вебом; Storybook 10 — линия проверена, совместимость с Vite 8 нет |
| Утверждает, а не противоречит brownfield | strong | Структура папок, ключи, `buildTasksPath`, `ApiError` сняты с кода |
| Покрывает возможности speс'а (PRD) | adequate | FR-1…FR-12 покрыты таблицей; FR-3 счётчик описан в AD-2 отдельно — хорошо |
| Heritage parent spine | n/a | Нет |
| Каждое измерение altitude решено/отложено/вопрос | adequate | Операционный конверт (деплой/среды/CI) — в Deferred одной строкой; для полигона достаточно |

### Findings

- **[critical] AD-6 не закрывает префиксную инвалидацию вручную** (AD-6) — компонент может вызвать `queryClient.invalidateQueries({ queryKey: ["tasks"] })` и «сделать всё правильно» по букве AD-6. *Fix:* запретить вызов `useQueryClient()` из `components/` целиком; инвалидация — только внутри хуков `lib/query`.
- **[critical] AD-2 дублирование не выражено в AD-11** (AD-2 vs AD-11) — `TaskQuery` объявлен в `types`, но стор `TaskFilterStore` держит поля `query/status/priority/sort`, которые являются проекцией `TaskQuery`; AD-11 не требует синхронизации формы проекция↔контракт. *Fix:* явно: `queryParams` строится заново из полей стора и не кэшируется; маппинг — единственное место, при изменении `TaskQuery` правится `task-filter-store.ts`.
- **[high] `useStore` вне провайдера — путь без роли** (Design Paradigm / stores) — `useStore()` бросает ошибку вне `StoreProvider`, но где обязан быть провайдер и как его вставляют тесты — не закреплено. *Fix:* AD-14: `StoreProvider` ставится только в `components/providers.tsx` в корне; тест создаёт свой экземпляр `RootStore` и передаёт его `StoreProvider`.
- **[high] Ошибка `ApiError` от `remove()` теряет статус** (AD-12) — `tasksApi.remove` бросает `ApiError`, но не устанавливает `status` в ответе (в текущем коде `remove` не парсит тело); AD-12 обязывает `{ error: string }`, но не обязывает клиента читать его для DELETE. *Fix:* уточнить, что DELETE либо возвращает тело ошибки, либо клиент синтезирует текст из статуса.
- **[medium] Cache-keys: `taskKeys` не в типе** (AD-6) — ключи выводятся как `readonly`, но `getQueriesData<TaskListResponse>({ queryKey: ["tasks","list"] })` в `useUpdateTask` использует литерал-префикс. *Fix:* разрешить в `lib/query` только функции; литерал использовать через `taskKeys.lists()`.
- **[medium] AD-5 не покрывает SSR/сериализацию** (AD-5) — клиент создаётся в `useState`, в Next.js там могут быть разные инстансы на сервере. *Fix:* уточнить, что стенд не использует серверную предзагрузку (нет dehydrated state), поэтому это допустимо.

## Ad-hoc lens — операционный конверт

- **Deployment & environments:** не применимо в v1 — но спайн должен явно сказать «деплой не вводится, стенд живёт на `next dev` / `npm start`». Сейчас это только в Deferred, фиксирую.
- **Operations:** нет логов/телеметрии; при появлении — не AD, а отдельная история.
- **Provider/infra:** нет внешних провайдеров; локальный Node-процесс.
