"use client";

import { observer } from "mobx-react-lite";
import { useMemo } from "react";
import { useDebouncedValue } from "@/lib/hooks/use-debounced-value";
import { useDeleteTask, useTasks, useUpdateTask } from "@/lib/query/tasks";
import { useStore } from "@/stores/store-provider";
import { TaskFilters } from "./task-filters";
import { TaskForm } from "./task-form";
import { TaskList } from "./task-list";
import styles from "./tasks.module.scss";

export const TaskBoard = observer(function TaskBoard() {
  const { taskFilter } = useStore();
  const debouncedQuery = useDebouncedValue(taskFilter.query, 250);

  const query = useMemo(
    () => ({ ...taskFilter.queryParams, q: debouncedQuery.trim() || undefined }),
    [taskFilter.queryParams, debouncedQuery],
  );

  const tasksQuery = useTasks(query);
  const updateTask = useUpdateTask();
  const deleteTask = useDeleteTask();

  return (
    <div className={styles.board}>
      <div className={styles.mainColumn}>
        <TaskFilters
          resultCount={tasksQuery.data?.total ?? 0}
          isFetching={tasksQuery.isFetching && !tasksQuery.isPending}
        />
        <TaskList
          tasks={tasksQuery.data?.items}
          isPending={tasksQuery.isPending}
          isError={tasksQuery.isError}
          errorMessage={
            tasksQuery.error instanceof Error ? tasksQuery.error.message : undefined
          }
          updatingId={updateTask.isPending ? updateTask.variables?.id : undefined}
          deletingId={deleteTask.isPending ? deleteTask.variables : undefined}
          onStatusChange={(id, status) => updateTask.mutate({ id, patch: { status } })}
          onDelete={(id) => deleteTask.mutate(id)}
        />
      </div>

      <aside className={styles.sideColumn}>
        <TaskForm />
        <div className={styles.empty} style={{ padding: "20px 16px", textAlign: "left" }}>
          <p className={styles.emptyTitle}>Как это устроено</p>
          <p>
            Фильтры живут в MobX, данные и мутации — в React Query. Переключение статуса
            оптимистичное: UI меняется сразу, кэш откатывается при ошибке.
          </p>
        </div>
      </aside>
    </div>
  );
});
