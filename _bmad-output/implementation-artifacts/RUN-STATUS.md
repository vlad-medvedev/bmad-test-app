# Состояние прогона BMAD — bmad-test-app

Дата: 2026-12-13. Эпики 1–4 закрыты; эпик 5 (технические долги прогона) добавлен в backlog. Планировочные артефакты финализированы.

## Документы (финальные)

| Артефакт | Путь | Статус |
| --- | --- | --- |
| Бриф | `_bmad-output/planning-artifacts/briefs/brief-bmad-test-app-2026-12-10/brief.md` | final |
| PRD | `_bmad-output/planning-artifacts/prds/prd-bmad-test-app-2026-12-12/prd.md` | final |
| Архитектурный спайн | `_bmad-output/planning-artifacts/architecture/architecture-bmad-test-app-2026-12-12/ARCHITECTURE-SPINE.md` | final |
| Эпики и истории | `_bmad-output/planning-artifacts/epics.md` | final |
| Трекинг спринта | `_bmad-output/implementation-artifacts/sprint-status.yaml` | все эпики done |
| Ретроспективы | `_bmad-output/implementation-artifacts/epic-{1..4}-retrospective.md` | 1–4 |

## Код

| Показатель | Значение |
| --- | --- |
| Тесты | 77 в 24 файлах |
| Покрытие строк | 87% (порог 70%) |
| `npm run typecheck` | зелёный |
| `npm run lint` | зелёный, 0 предупреждений |
| `npm run build` | зелёный на машине владельца (Next.js 16.5.1, Turbopack) |
| Storybook | 10.6.10 установлен, `peer vite "^8"` подтверждён |
| Стартовый бандл | 434.6 KB raw / 130.2 KB gzip, зафиксировано в README |

## Технические долги, найденные прогоном

Оформлены как **Epic 5: Технические долги прогона** в `epics.md` (Stories 5.1–5.3)
и заведены в `sprint-status.yaml` со статусом `backlog`.

1. **`npm run analyze` не работает.** `@next/bundle-analyzer` несовместим с Turbopack:
   сборка проходит, треемап не строится. Официальный путь — `next analyze` либо
   `next build --webpack` только для анализа. **Story 5.1.**
2. **Next.js 16 на Turbopack не печатает «First Load JS» в таблице маршрутов.**
   Размер снимается скриптом из `.next/build-manifest.json`; команда и цифры лежат
   в README. **Story 5.2**, перепроверка — **Story 5.3**.
3. **Песочница DSH блокирует дочерние процессы.** `next build` и `storybook build`
   в агенте падают на `spawn EPERM`; на машине владельца сборка зелёная. Это
   ограничение инструмента, а не проекта — в эпик не вынесено.

## Окружение, встреченное за прогон

- `uv` отсутствует; скрипты BMAD запускаются встроенным Python.
- Глобальный конфиг BMAD содержал устаревший `communication_language` (`简体中文`) и
  чужой `user_name` (`BMad`); работа велась на русском.
- `render_skill.py` падал на неоднозначности `implementation_artifacts` (GDS + BMM);
  разрешено локальной копией `_bmad/` с ключами GDS под префиксом `gds_`.
- Каталог `_bmad/render/` недоступен на запись (запрет `DENY (DC)` из песочницы).
- `npm install` и `next build` в песочнице упирались в ограничения дочерних процессов;
  установку Storybook и прод-сборку владелец выполнил вне песочницы.

## Итог по критерию прогона

Главный критерий брифа — «методология не мешает». Четыре ретроспективы называют
решения, которые документ изменил в коде: граница MobX / React Query, откат в хуке
мутации, отдельные формы ошибок для задач и дашборда, приёмы со ссылками на реальные
файлы. Документ меняет решение, а не просто лежит рядом — критерий SM-3 выполнен.

Открытый вопрос на будущее — пункт 1 из технических долгов: `npm run analyze` не
строит треемап, и его надо перевести на `next analyze`.
