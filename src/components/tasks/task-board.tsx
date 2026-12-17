"use client";

import { observer } from "mobx-react-lite";
import { useMemo, useState } from "react";
import { useDebouncedValue } from "@/lib/hooks/use-debounced-value";
import { useDeleteTask, useTasks, useUpdateTask } from "@/lib/query/tasks";
import { useStore } from "@/stores/store-provider";
import type { TaskStatus } from "@/types/task";
import { DeleteConfirm } from "./delete-confirm";
import { TaskFilters } from "./task-filters";
import { TaskFeedback } from "./task-feedback";
import { TaskForm } from "./task-form";
import { TaskList } from "./task-list";
import styles from "./tasks.module.scss";

/** Тексты ошибок по id задачи. Хранится локально (AD-2): это не серверные данные. */
export type TaskFeedbackMap = Record<string, string>;

export const TaskBoard = observer(function TaskBoard() {
  const { taskFilter } = useStore();
  const debouncedQuery = useDebouncedValue(taskFilter.query, 250);
  const [feedback, setFeedback] = useState<TaskFeedbackMap>({});
  const [hiddenNotice, setHiddenNotice] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<{ id: string; title: string } | null>(null);

  const query = useMemo(
    () => ({ ...taskFilter.queryParams, q: debouncedQuery.trim() || undefined }),
    [taskFilter.queryParams, debouncedQuery],
  );

  const tasksQuery = useTasks(query);
  const updateTask = useUpdateTask();
  const deleteTask = useDeleteTask();

  function setItemFeedback(id: string, message: string | null) {
    setFeedback((current) => {
      const next = { ...current };
      if (message) next[id] = message;
      else delete next[id];
      return next;
    });
  }

  function handleStatusChange(id: string, status: TaskStatus) {
    setItemFeedback(id, null);
    updateTask.mutate(
      { id, patch: { status } },
      // AD-3: откат делает хук. Экран только показывает текст и предлагает повтор.
      { onError: (error) => setItemFeedback(id, messageOf(error)) },
    );
  }

  function handleDelete(id: string) {
    // FR-4: сначала подтверждение, запрос уходит только после него.
    const task = tasksQuery.data?.items.find((item) => item.id === id);
    setPendingDelete({ id, title: task?.title ?? id });
  }

  function confirmDelete() {
    if (!pendingDelete) return;
    const { id } = pendingDelete;
    setPendingDelete(null);
    setItemFeedback(id, null);
    deleteTask.mutate(id, { onError: (error) => setItemFeedback(id, messageOf(error)) });
  }

  async function handleTaskCreated() {
    // FR-2: созданная задача без отметки «скрыта фильтрами» выглядит потерянной.
    // Фильтры читаются синхронно: данные мутации обновятся не в этом же тике.
    setHiddenNotice(taskFilter.isFiltered);
  }

  return (
    <div className={styles.board}>
      <div className={styles.mainColumn}>
        <TaskFilters
          // AD-2: total не копируется в MobX и не подменяется нулём —
          // до ответа это `undefined`, и счётчик показывает «—».
          resultCount={tasksQuery.data?.total}
          isFetching={tasksQuery.isFetching && !tasksQuery.isPending}
        />
        {hiddenNotice && (
          <TaskFeedback
            tone="success"
            onRetry={() => {
              taskFilter.reset();
              setHiddenNotice(false);
            }}
            retryLabel="Сбросить фильтры"
          >
            Задача добавлена, но скрыта текущими фильтрами.
          </TaskFeedback>
        )}
        <TaskList
          tasks={tasksQuery.data?.items}
          isPending={tasksQuery.isPending}
          isError={tasksQuery.isError}
          errorMessage={
            tasksQuery.error instanceof Error ? tasksQuery.error.message : undefined
          }
          updatingId={updateTask.isPending ? updateTask.variables?.id : undefined}
          deletingId={deleteTask.isPending ? deleteTask.variables : undefined}
          feedback={feedback}
          onStatusChange={handleStatusChange}
          onDelete={handleDelete}
          onRetryStatus={(id) => {
            const task = tasksQuery.data?.items.find((item) => item.id === id);
            if (task) handleStatusChange(id, task.status);
          }}
          onRetryDelete={(id) => handleDelete(id)}
        />
      </div>

      <aside className={styles.sideColumn}>
        <TaskForm onCreated={handleTaskCreated} />
        <div className={styles.empty} style={{ padding: "20px 16px", textAlign: "left" }}>
          <p className={styles.emptyTitle}>Как это устроено</p>
          <p>
            Фильтры живут в MobX, данные и мутации — в React Query. Переключение статуса
            оптимистичное: UI меняется сразу, кэш откатывается при ошибке.
          </p>
        </div>
      </aside>

      {pendingDelete && (
        <DeleteConfirm
          title={pendingDelete.title}
          isDeleting={deleteTask.isPending}
          onConfirm={confirmDelete}
          onCancel={() => setPendingDelete(null)}
        />
      )}
    </div>
  );
});

function messageOf(error: unknown): string {
  return error instanceof Error ? error.message : "Не удалось выполнить запрос";
}
