"use client";

import { useTaskStats } from "@/lib/query/tasks";
import { DashboardError } from "./dashboard-error";
import styles from "./dashboard.module.scss";

/**
 * Тяжёлый (в теории) виджет: подключается отдельным чанком.
 * Данные берёт из того же кэша React Query, что и карточки статистики.
 */
export function ActivityChart() {
  const { data, isPending, isError, refetch, error } = useTaskStats();

  // FR-6: при ошибке график говорит об этом, а не висит скелетоном.
  if (isError) {
    return (
      <section className={styles.chartCard} aria-label="Активность за семь дней">
        <header className={styles.chartHead}>
          <h2 className={styles.chartTitle}>Активность за 7 дней</h2>
        </header>
        <DashboardError onRetry={() => void refetch()}>
          {error instanceof Error ? error.message : "График недоступен"}
        </DashboardError>
      </section>
    );
  }

  if (isPending || !data) {
    return <div className={`${styles.chartCard} ${styles.chartSkeleton}`} aria-hidden="true" />;
  }

  const max = Math.max(1, ...data.lastSevenDays.map((point) => point.created + point.closed));
  const chartHeight = 140;
  const barWidth = 34;
  const gap = 18;

  return (
    <section className={styles.chartCard} aria-label="Активность за семь дней">
      <header className={styles.chartHead}>
        <h2 className={styles.chartTitle}>Активность за 7 дней</h2>
        <div className={styles.legend}>
          <span>
            <i className={styles.legendCreated} /> создано
          </span>
          <span>
            <i className={styles.legendClosed} /> закрыто
          </span>
        </div>
      </header>

      <svg
        className={styles.chart}
        viewBox={`0 0 ${data.lastSevenDays.length * (barWidth + gap)} ${chartHeight + 28}`}
        role="img"
        aria-label={`Создано и закрыто задач по дням: ${data.lastSevenDays
          .map((point) => `${point.date}: ${point.created}/${point.closed}`)
          .join(", ")}`}
      >
        {data.lastSevenDays.map((point, index) => {
          const x = index * (barWidth + gap);
          const createdHeight = (point.created / max) * chartHeight;
          const closedHeight = (point.closed / max) * chartHeight;
          const label = new Date(point.date).toLocaleDateString("ru-RU", { weekday: "short" });

          return (
            <g key={point.date} transform={`translate(${x}, 0)`}>
              <rect
                x="0"
                y={chartHeight - createdHeight}
                width={barWidth / 2 - 2}
                height={createdHeight}
                rx="3"
                className={styles.barCreated}
              />
              <rect
                x={barWidth / 2 + 2}
                y={chartHeight - closedHeight}
                width={barWidth / 2 - 2}
                height={closedHeight}
                rx="3"
                className={styles.barClosed}
              />
              <text
                x={barWidth / 2}
                y={chartHeight + 18}
                textAnchor="middle"
                className={styles.axisLabel}
              >
                {label}
              </text>
            </g>
          );
        })}
      </svg>
    </section>
  );
}
