"use client";

import { useTaskStats } from "@/lib/query/tasks";
import { DashboardError } from "./dashboard-error";
import styles from "./dashboard.module.scss";

const cards = [
  { key: "total", label: "Всего задач", hint: "в стенде" },
  { key: "todo", label: "К выполнению", hint: "ещё не начаты" },
  { key: "inProgress", label: "В работе", hint: "взяты в спринт" },
  { key: "done", label: "Готово", hint: "закрыты" },
] as const;

export function StatsGrid() {
  const { data, isPending, isError, refetch, error } = useTaskStats();

  if (isError) {
    return (
      <DashboardError onRetry={() => void refetch()}>
        {error instanceof Error ? error.message : "Статистика недоступна"}
      </DashboardError>
    );
  }

  return (
    <section aria-label="Сводка по задачам">
      <div className={styles.statGrid}>
        {cards.map((card) => (
          <article key={card.key} className={styles.statCard}>
            <p className={styles.statLabel}>{card.label}</p>
            {/* FR-5: до ответа «—», после — значение из ответа (в т.ч. честный 0). */}
            <p className={styles.statValue}>
              {isPending || !data ? "—" : (data[card.key] ?? 0)}
            </p>
            <p className={styles.statHint}>{card.hint}</p>
          </article>
        ))}
      </div>

      <div className={styles.progressCard}>
        <div className={styles.progressHead}>
          <span>Прогресс спринта</span>
          <strong>{isPending || !data ? "…" : `${data.completionRate}%`}</strong>
        </div>
        <div
          className={styles.progressTrack}
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={data?.completionRate ?? 0}
          aria-valuetext={data ? `${data.completionRate}% задач выполнено` : "загружается"}
          aria-label="Доля выполненных задач"
        >
          <span
            className={styles.progressFill}
            style={{ width: `${data?.completionRate ?? 0}%` }}
          />
        </div>
      </div>
    </section>
  );
}
