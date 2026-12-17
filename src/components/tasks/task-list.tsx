"use client";

import type { Task, TaskStatus } from "@/types/task";
import type { TaskFeedbackMap } from "./task-board";
import { TaskItem } from "./task-item";
import styles from "./tasks.module.scss";

interface TaskListProps {
  tasks: Task[] | undefined;
  isPending: boolean;
  isError: boolean;
  errorMessage?: string;
  updatingId?: string;
  deletingId?: string;
  /** Ошибки мутаций по id задачи — тексты приходят из ApiError (AD-4). */
  feedback?: TaskFeedbackMap;
  onStatusChange: (id: string, status: TaskStatus) => void;
  onDelete: (id: string) => void;
  onRetryStatus: (id: string) => void;
  onRetryDelete: (id: string) => void;
}

export function TaskList({
  tasks,
  isPending,
  isError,
  errorMessage,
  updatingId,
  deletingId,
  feedback,
  onStatusChange,
  onDelete,
  onRetryStatus,
  onRetryDelete,
}: TaskListProps) {
  if (isPending) {
    return (
      <div className={styles.list} role="status" aria-label="Загрузка задач">
        <div className={styles.skeletonItem} />
        <div className={styles.skeletonItem} />
        <div className={styles.skeletonItem} />
      </div>
    );
  }

  if (isError) {
    return (
      <div className={styles.error} role="alert">
        Не удалось загрузить задачи{errorMessage ? `: ${errorMessage}` : ""}. Попробуйте обновить
        страницу.
      </div>
    );
  }

  if (!tasks || tasks.length === 0) {
    return (
      <div className={styles.empty}>
        <p className={styles.emptyTitle}>Ничего не найдено</p>
        <p>Снимите часть фильтров или добавьте новую задачу в форме справа.</p>
      </div>
    );
  }

  return (
    <ul className={styles.list} aria-label="Список задач">
      {tasks.map((task) => (
        <TaskItem
          key={task.id}
          task={task}
          onStatusChange={onStatusChange}
          onDelete={onDelete}
          isUpdating={updatingId === task.id}
          isDeleting={deletingId === task.id}
          errorMessage={feedback?.[task.id]}
          onRetry={() => onRetryStatus(task.id)}
          onRetryDelete={() => onRetryDelete(task.id)}
        />
      ))}
    </ul>
  );
}
