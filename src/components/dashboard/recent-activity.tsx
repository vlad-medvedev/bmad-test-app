"use client";

import Link from "next/link";
import { useTasks } from "@/lib/query/tasks";
import { StatusBadge } from "@/components/tasks/task-badges";
import { DashboardError } from "./dashboard-error";
import styles from "./dashboard.module.scss";

export function RecentActivity() {
  const { data, isPending, isError, refetch, error } = useTasks({ limit: 4, sort: "newest" });

  return (
    <section className={styles.recentCard} aria-label="Последние задачи">
      <header className={styles.recentHead}>
        <h2 className={styles.chartTitle}>Последние задачи</h2>
        <Link href="/tasks" className={styles.link}>
          Все задачи →
        </Link>
      </header>

      {isPending && <p className={styles.recentMuted}>Загружаем…</p>}

      {isError && (
        <DashboardError onRetry={() => void refetch()}>
          {error instanceof Error ? error.message : "Список недоступен"}
        </DashboardError>
      )}

      {data && data.items.length === 0 && (
        <p className={styles.recentMuted}>Задач пока нет.</p>
      )}

      <ul className={styles.recentList}>
        {data?.items.map((task) => (
          <li key={task.id} className={styles.recentItem}>
            <span className={styles.recentTitle}>{task.title}</span>
            <StatusBadge status={task.status} />
          </li>
        ))}
      </ul>
    </section>
  );
}
