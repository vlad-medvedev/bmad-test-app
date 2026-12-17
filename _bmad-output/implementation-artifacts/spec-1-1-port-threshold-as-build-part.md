---
title: '1-1 Порог покрытия как часть сборки'
type: 'chore'
created: '2026-12-12'
status: 'ready-for-dev'
route: 'dispatch'
review_loop_iteration: 0
baseline_commit: '6317ec591ed3465873d5f87b7c1a7f6f4407769a'
context:
  - '_bmad-output/planning-artifacts/prds/prd-bmad-test-app-2026-12-12/prd.md'
  - '_bmad-output/planning-artifacts/architecture/architecture-bmad-test-app-2026-12-12/ARCHITECTURE-SPINE.md'
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** покрытие строк по `src/**` сегодня 32.78%, а в `vitest.config.mts` нет `coverage.thresholds` — цифра из брифа «не ниже 70%» ни к чему не обязывает и падает незаметно.

**Approach:** задать порог покрытия в конфиге Vitest и зафиксировать его в README. Дальше каждая история держит покрытие сама, потому что красный `test:coverage` виден сразу.

## Boundaries & Constraints

**Always:** порог относится к строкам по `src/**`; исключения из покрытия остаются прежними (`*.d.ts`, `app/**/layout.tsx`, `app/**/page.tsx`, `app/api/**`, `server/**`); AD-8 спайна — порог часть сборки, не отчёт.

**Never:** не сужать порог по папкам; не трогать сам набор тестов; не вводить CI.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| Порог задан | `npm run test:coverage` при покрытии 32.78% | команда завершается с ошибкой и называет недобор | понятное сообщение о недоборе покрытия |
| Прежние проверки | `npm run test` / `lint` / `typecheck` / `build` | зелёные, поведение не изменилось | — |

</frozen-after-approval>

## Code Map

- `vitest.config.mts` — единственное место, где живёт `coverage`; сюда добавляется `thresholds`.
- `package.json` — скрипт `test:coverage` уже есть, менять не нужно.
- `README.md` — раздел «Тесты»; здесь появляется строка о пороге.
- `src/**` — покрытие считается по этим файлам, исключения в конфиге.

## Tasks & Acceptance

**Execution:**
- [ ] `vitest.config.mts` — добавить `coverage.thresholds.lines = 70` — AD-8, NFR-1.
- [ ] `README.md` — одна строка о пороге и где он задан — SM-2.
- [ ] `_bmad-output/implementation-artifacts/sprint-status.yaml` — 1-1 в `ready-for-dev`.

**Acceptance Criteria:**
- Given конфиг с `thresholds.lines = 70`, when `npm run test:coverage` при покрытии 32.78%, then команда завершается с ошибкой.
- Given прежний набор тестов, when `npm run test`, then все 17 тестов зелёные.
- Given изменения в конфиге, when `npm run lint` и `npm run typecheck`, then они зелёные.

## Implementation Notes

Спецификация разрешена до `ready-for-dev` решением владельца «реализуй сам по спеку» (без отдельного checkpoint). Записано как отступление от шага-02 снапшота.

## Spec Change Log

## Review Triage Log

## Verification

**Commands:**
- `npm run test:coverage` — expected: FAIL с сообщением о недоборе 70%.
- `npm run test` — expected: 17 passed.
- `npm run lint`, `npm run typecheck` — expected: exit 0.
