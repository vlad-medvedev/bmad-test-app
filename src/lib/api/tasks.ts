import type {
  CreateTaskInput,
  DashboardStats,
  Task,
  TaskListResponse,
  TaskQuery,
  UpdateTaskInput,
} from "@/types/task";

export class ApiError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    ...init,
    headers: { "Content-Type": "application/json", ...init?.headers },
  });

  if (!response.ok) {
    const payload = (await response.json().catch(() => null)) as { error?: string } | null;
    throw new ApiError(payload?.error ?? `Запрос ${url} вернул ${response.status}`, response.status);
  }

  return (await response.json()) as T;
}

/** Сериализует фильтры в стабильный URL — он же становится ключом React Query. */
export function buildTasksPath(query: TaskQuery = {}): string {
  const params = new URLSearchParams();

  if (query.q?.trim()) params.set("q", query.q.trim());
  if (query.status && query.status !== "all") params.set("status", query.status);
  if (query.priority && query.priority !== "all") params.set("priority", query.priority);
  if (query.sort && query.sort !== "newest") params.set("sort", query.sort);
  if (typeof query.limit === "number") params.set("limit", String(query.limit));

  const search = params.toString();
  return search ? `/api/tasks?${search}` : "/api/tasks";
}

export const tasksApi = {
  list(query: TaskQuery = {}): Promise<TaskListResponse> {
    return request<TaskListResponse>(buildTasksPath(query));
  },

  stats(): Promise<DashboardStats> {
    return request<DashboardStats>("/api/stats");
  },

  create(input: CreateTaskInput): Promise<Task> {
    return request<Task>("/api/tasks", { method: "POST", body: JSON.stringify(input) });
  },

  update(id: string, patch: UpdateTaskInput): Promise<Task> {
    return request<Task>(`/api/tasks/${id}`, { method: "PATCH", body: JSON.stringify(patch) });
  },

  remove(id: string): Promise<void> {
    return fetch(`/api/tasks/${id}`, { method: "DELETE" }).then((response) => {
      if (!response.ok) throw new ApiError(`Не удалось удалить задачу ${id}`, response.status);
    });
  },
};
