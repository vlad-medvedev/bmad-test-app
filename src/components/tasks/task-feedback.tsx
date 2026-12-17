"use client";

import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import styles from "./tasks.module.scss";

interface TaskFeedbackProps {
  children: ReactNode;
  /** Тон делает сообщение об ошибке видимым, а подтверждение спокойным. */
  tone?: "error" | "success";
  /** Если задан — рядом с текстом показывается действие «Повторить». */
  onRetry?: () => void;
  retryLabel?: string;
}

/**
 * Локальный примитив обратной связи экрана задач (AD-4).
 *
 * Живёт в `components/tasks`, а не в `components/ui`, чтобы не расширять
 * набор UI-примитивов за пределы Button и Badge. Компоненты, которые
 * вызывают мутацию, показывают здесь факт ошибки, но **не** откатывают
 * состояние: откат живёт в `lib/query/tasks.ts` (AD-3).
 */
export function TaskFeedback({
  children,
  tone = "error",
  onRetry,
  retryLabel = "Повторить",
}: TaskFeedbackProps) {
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={[styles.feedback, tone === "error" ? styles.feedbackError : styles.feedbackSuccess]
        .filter(Boolean)
        .join(" ")}
    >
      <span>{children}</span>
      {onRetry && (
        <Button type="button" variant="ghost" size="sm" onClick={onRetry}>
          {retryLabel}
        </Button>
      )}
    </div>
  );
}
