"use client";

import { observer } from "mobx-react-lite";
import { PRIORITIES, STATUSES, PRIORITY_LABELS, SORT_LABELS, STATUS_LABELS } from "@/types/task";
import { useStore } from "@/stores/store-provider";
import { Button } from "@/components/ui/button";
import styles from "./tasks.module.scss";

interface TaskFiltersProps {
  /** `undefined` пока первого ответа ещё нет — тогда счётчик показывает «—». */
  resultCount: number | undefined;
  isFetching: boolean;
}

export const TaskFilters = observer(function TaskFilters({
  resultCount,
  isFetching,
}: TaskFiltersProps) {
  const { taskFilter } = useStore();

  return (
    <section className={styles.filters} aria-label="Фильтры задач">
      <div className={styles.searchRow}>
        <div className={styles.searchField}>
          <svg
            className={styles.searchIcon}
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.2-3.2" />
          </svg>
          <input
            id="task-search"
            className={styles.searchInput}
            type="search"
            placeholder="Поиск по названию, описанию, тегу или исполнителю"
            aria-label="Поиск задач"
            value={taskFilter.query}
            onChange={(event) => taskFilter.setQuery(event.target.value)}
          />
        </div>
        {taskFilter.isFiltered && (
          <Button variant="secondary" size="sm" onClick={() => taskFilter.reset()}>
            Сбросить
          </Button>
        )}
      </div>

      <div className={styles.segmented} role="group" aria-label="Статус задачи">
        <button
          type="button"
          className={[styles.segment, taskFilter.status === "all" ? styles.segmentActive : ""]
            .filter(Boolean)
            .join(" ")}
          aria-pressed={taskFilter.status === "all"}
          onClick={() => taskFilter.setStatus("all")}
        >
          Все
        </button>
        {STATUSES.map((status) => (
          <button
            key={status}
            type="button"
            className={[
              styles.segment,
              taskFilter.status === status ? styles.segmentActive : "",
            ]
              .filter(Boolean)
              .join(" ")}
            aria-pressed={taskFilter.status === status}
            onClick={() => taskFilter.setStatus(status)}
          >
            {STATUS_LABELS[status]}
          </button>
        ))}
      </div>

      <div className={styles.selects}>
        <div className={styles.selectGroup}>
          <label className={styles.label} htmlFor="task-priority">
            Приоритет
          </label>
          <select
            id="task-priority"
            className={styles.select}
            value={taskFilter.priority}
            onChange={(event) =>
              taskFilter.setPriority(event.target.value as typeof taskFilter.priority)
            }
          >
            <option value="all">Любой</option>
            {PRIORITIES.map((priority) => (
              <option key={priority} value={priority}>
                {PRIORITY_LABELS[priority]}
              </option>
            ))}
          </select>
        </div>

        <div className={styles.selectGroup}>
          <label className={styles.label} htmlFor="task-sort">
            Сортировка
          </label>
          <select
            id="task-sort"
            className={styles.select}
            value={taskFilter.sort}
            onChange={(event) => taskFilter.setSort(event.target.value as typeof taskFilter.sort)}
          >
            {Object.entries(SORT_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className={styles.filterMeta}>
        {/* FR-3: до первого ответа «—», после — total из ответа, а не длина items. */}
        <span aria-live="polite">
          Найдено: <strong>{resultCount ?? "—"}</strong>
        </span>
        {isFetching && (
          <span className={styles.fetching}>
            <span className={styles.fetchingDot} aria-hidden="true" />
            обновляем…
          </span>
        )}
      </div>
    </section>
  );
});
