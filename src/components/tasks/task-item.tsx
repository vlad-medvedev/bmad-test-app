"use client";

import { Button } from "@/components/ui/button";
import type { Task, TaskStatus } from "@/types/task";
import { PriorityBadge, StatusBadge } from "./task-badges";
import { TaskFeedback } from "./task-feedback";
import styles from "./tasks.module.scss";

const nextStatus: Record<TaskStatus, TaskStatus> = {
  todo: "in_progress",
  in_progress: "done",
  done: "todo",
};

const toggleHint: Record<TaskStatus, string> = {
  todo: "Взять в работу",
  in_progress: "Отметить готовой",
  done: "Вернуть в работу",
};

interface TaskItemProps {
  task: Task;
  onStatusChange: (id: string, status: TaskStatus) => void;
  onDelete: (id: string) => void;
  isUpdating: boolean;
  isDeleting: boolean;
  /** Текст ошибки мутации этой задачи; откат делает хук (AD-3). */
  errorMessage?: string;
  onRetry?: () => void;
  onRetryDelete?: () => void;
}

export function TaskItem({
  task,
  onStatusChange,
  onDelete,
  isUpdating,
  isDeleting,
  errorMessage,
  onRetry,
  onRetryDelete,
}: TaskItemProps) {
  const isDone = task.status === "done";

  return (
    <li className={styles.item}>
      <button
        type="button"
        className={[
          styles.statusToggle,
          task.status === "in_progress" ? styles.statusToggleInProgress : "",
          task.status === "done" ? styles.statusToggleDone : "",
        ]
          .filter(Boolean)
          .join(" ")}
        onClick={() => onStatusChange(task.id, nextStatus[task.status])}
        disabled={isUpdating}
        aria-label={`${toggleHint[task.status]}: ${task.title}`}
        title={toggleHint[task.status]}
      >
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          {task.status === "in_progress" ? (
            <circle cx="12" cy="12" r="4" fill="currentColor" />
          ) : (
            <path
              d="m5 12.5 4.5 4.5L19 7.5"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}
        </svg>
      </button>

      <div className={styles.itemBody}>
        <h3 className={[styles.itemTitle, isDone ? styles.itemDone : ""].filter(Boolean).join(" ")}>
          {task.title}
        </h3>
        {task.description && <p className={styles.itemDescription}>{task.description}</p>}
        <div className={styles.itemMeta}>
          <StatusBadge status={task.status} />
          <PriorityBadge priority={task.priority} />
          <span className={styles.assignee}>{task.assignee}</span>
          {task.tags.map((tag) => (
            <span key={tag} className={styles.tag}>
              #{tag}
            </span>
          ))}
        </div>
        {errorMessage && (
          <TaskFeedback onRetry={onRetry ?? onRetryDelete}>{errorMessage}</TaskFeedback>
        )}
      </div>

      <div className={styles.itemAside}>
        <Button
          variant="ghost"
          size="sm"
          className={styles.deleteButton}
          onClick={() => onDelete(task.id)}
          isLoading={isDeleting}
          aria-label={`Удалить задачу «${task.title}»`}
        >
          Удалить
        </Button>
      </div>
    </li>
  );
}
