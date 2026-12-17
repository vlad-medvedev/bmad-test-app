"use client";

import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { tasksApi } from "@/lib/api/tasks";
import type {
  CreateTaskInput,
  TaskListResponse,
  TaskQuery,
  UpdateTaskInput,
} from "@/types/task";

export const taskKeys = {
  all: ["tasks"] as const,
  /** Префикс всех списочных кэшей — единственная ручка для инвалидации и снимка. */
  lists: () => ["tasks", "list"] as const,
  list: (query: TaskQuery) => ["tasks", "list", query] as const,
  stats: ["tasks", "stats"] as const,
};

export function useTasks(query: TaskQuery) {
  return useQuery({
    queryKey: taskKeys.list(query),
    queryFn: () => tasksApi.list(query),
    // Не мигаем пустым списком, пока грузится новый фильтр.
    placeholderData: keepPreviousData,
  });
}

export function useTaskStats() {
  return useQuery({
    queryKey: taskKeys.stats,
    queryFn: tasksApi.stats,
    staleTime: 15_000,
  });
}

export function useCreateTask() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CreateTaskInput) => tasksApi.create(input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: taskKeys.all }),
  });
}

export function useUpdateTask() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, patch }: { id: string; patch: UpdateTaskInput }) =>
      tasksApi.update(id, patch),

    // Оптимистичное обновление: переключатель статуса отрабатывает сразу,
    // а при ошибке кэш откатывается к снимку.
    onMutate: async ({ id, patch }) => {
      await queryClient.cancelQueries({ queryKey: taskKeys.all });
      // AD-3: снимок — только по ключам, которые отдаёт taskKeys.lists().
      const previous = queryClient.getQueriesData<TaskListResponse>({
        queryKey: taskKeys.lists(),
      });

      queryClient.setQueriesData<TaskListResponse>({ queryKey: taskKeys.lists() }, (old) =>
        old
          ? {
              ...old,
              items: old.items.map((task) => (task.id === id ? { ...task, ...patch } : task)),
            }
          : old,
      );

      return { previous };
    },

    onError: (_error, _variables, context) => {
      context?.previous.forEach(([key, data]) => queryClient.setQueryData(key, data));
    },

    onSettled: () => queryClient.invalidateQueries({ queryKey: taskKeys.all }),
  });
}

export function useDeleteTask() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => tasksApi.remove(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: taskKeys.all }),
  });
}
