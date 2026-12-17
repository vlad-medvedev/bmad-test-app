"use client";

import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import styles from "./dashboard.module.scss";

interface DashboardErrorProps {
  children: ReactNode;
  onRetry?: () => void;
}

/**
 * Ошибка на экране дашборда (AD-4).
 *
 * Отдельная от `components/tasks/task-feedback.tsx`: PRD §6.1 FR-9 держит
 * набор UI-примитивов в Button и Badge, а переиспользование общей формы
 * заставило бы вынести её в `components/ui`. Ошибка живёт там, где случилась.
 */
export function DashboardError({ children, onRetry }: DashboardErrorProps) {
  return (
    <div role="alert" className={styles.dashboardError}>
      <span>{children}</span>
      {onRetry && (
        <Button type="button" variant="ghost" size="sm" onClick={onRetry}>
          Повторить
        </Button>
      )}
    </div>
  );
}
