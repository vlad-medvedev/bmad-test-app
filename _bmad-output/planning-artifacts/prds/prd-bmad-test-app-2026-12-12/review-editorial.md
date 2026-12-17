# Editorial Review — PRD bmad-test-app

**Read:** This document exists to help the owner of bmad-test-app (and the next BMAD step — architecture, epics, stories) decide what the stand must do to be a reusable base for a real project without ceremony.

**Structure model:** Strategic/Context (Pyramid) — PRD. Top-down, conclusion first, grouped support below, evidence after.

**Reader:** humans (default). **Style guide:** Microsoft Writing Style Guide. **Word metrics:** 2 575 words total.

## Pass `structure` — findings

| Pass | Original Text | Revised Text | Changes |
| --- | --- | --- | --- |
| structure | §0 «Назначение документа» (~64 words) | CONDENSE to 3 sentences: who reads it, what it is not, where the brief lives | Restates the brief's purpose; the brief link alone carries the rest. Saves ~30 words |
| structure | §7 «Пайплайн документов» (~81 words) | MOVE to §1 (Vision) as the last two sentences; §7 closes with a one-line «см. §1» | The pipeline is the thesis of the Vision, not a feature of the app; standalone it reads like a second Vision. Saves ~70 words |
| structure | §8 «Non-Goals» (~92 words) | MERGE the 9 brief-derived lines into one line «см. бриф, „Границы v1“»; keep only the 3 process-boundary lines, rename to «Границы» | Nine lines duplicate the brief verbatim and bury the 3 lines this PRD actually adds. Saves ~70 words |
| structure | §6.2 «Переносимость» (~65 words) | MOVE to §6.1 as FR-12 with testable consequences, or to §7 «Процесс» | It sits as a feature but has no FR id; downstream can't reference it. Net 0 words, +traceability |
| structure | §10 «Метрики успеха» (~206 words) | CONDENSE: SM-1 and SM-2 fold into one «стенд зелёный», SM-6 folds into §7 (three questions of the brief), keep SM-3, SM-C1..C3 | Six SMs plus three counter-metrics is heavier than the stakes; two thirds measure the same thing («it works») | 
| structure | §11 «Открытые вопросы» (~106 words) | MERGE §11.1 and §11.5 (both «куда дублировать документы?»); mark §11.2 and §11.3 `[BLOCKER]` | Duplicate question; unanswered blockers will silently reach epics. Saves ~15 words |
| structure | §12 «Индекс допущений» (~67 words) | PRESERVE | Roundtrip index — the one section downstream trusts; keep as is after its count is verified against the text. |

**Structure summary:** 6 recommendations (1 PRESERVE, 1 MOVE, 1 MERGE ×2, 2 CONDENSE). Estimated reduction if all accepted: ~185 words (~7 % of 2 575). Comprehension trade-off: moving the pipeline into Vision requires a reader to accept that the doc's shape is «product + the process around it», not a pure product spec — appropriate for a chain-top PRD.

## Pass `prose` — findings

| Pass | Original Text | Revised Text | Changes |
| --- | --- | --- | --- |
| prose | §6.1 FR-1 «…постоянная навигация внутрь стенда, её пункты совпадают с экранами» (§6.1 FR-1) | «…постоянная навигация с пунктами для всех экранов» | Removes a duplicate of §5 «Экран», which already enumerates `/`, `/dashboard`, `/tasks`, `/lab` |
| prose | §1 «отдельного критерия успеха у прогона нет — владелец просто смотрит и изучает. это осознанный режим наблюдения…» (§1) | «Критерия успеха у прогона нет: владелец смотрит и изучает. Режим наблюдения осознанный…» | Two sentences about «смотрит и изучает» in a row; second one carries the meaning |
| prose | §6.1 FR-5 «_Альтернатива, которую сознательно откладываем:_…» (§6.1 FR-5) | «Отложено: оптимистичное удаление с отменой — откат со снимком уже есть для статуса (FR-2); для удаления это вторая механика» | «Сознательно откладываем» is author's reassurance, not information; the rest is the reason |
| prose | §6.1 FR-9 «…в стори выставлены состояния: варianты и размеры Button, тона и `dot` у Badge» (§6.1 FR-9) | «…стори выставляет состояния: варианты и размеры Button, тона и `dot` у Badge» | Typo «варianты» (latin-in-cyrillic); «стлори» → «стори» |
| prose | §6.1 FR-9 «новые примитивы в v1 не добавляются. включая Skeleton» (§6.1 FR-9) | «Новые примитивы в v1 не добавляются, включая Skeleton» | Fragment; capitalized start |
| prose | §6.2 «демо-специфика (сид задач, темы уроков) живёт в…» (§6.2) | «демо-специфика (сид задач, тексты лаборатории) живёт в…» | «темы уроков» — метафора; «уроков» нигде больше не встречается |
| prose | §1 «…структуру, границы и тесты вместо того, чтобы выводить их заново» (§1) | «…структуру, границы и тесты, не выводя их заново» | Nominalization; shorter |
| prose | §2 «…стенд начат потому, что…» (§2) | «…стенд начат потому, что хотелось…» | Missing subject «хотелось чему?»; add «хотелось прогнать» |
| prose | §3.1 «"стенд работает как эталон" — параллельная работа» (§3.1) | «Стенд держит роль эталона: код, тесты и документы не расходятся» | «параллельная работа» не называет субъект и цель |
| prose | §4 UJ-1 «**Персона:** Junibox, разработчик…» (§4) | «**Персона:** Junibox, разработчик, который учится стеку» | «учится» уже стоит; reframe as «(владелец стенда)» — но это content, so Consider: replace with «Junibox, владелец стенда»? |
| prose | §10 SM-1 «Задачи работают по сценариям…» (§10) | «Сценарии задач работают» | Minimal fix only; the sentence is the list of criteria |

## Summary

Structure pass: 6 recommendations; ~185 words (~7 %) reducible. Prose pass: 11 fixes, most one line each, no change to meaning. Comprehension trade-off: none material; the merger of §8 loses the reader's ability to check Non-Goals against the brief line by line, so the pointer must be exact.
