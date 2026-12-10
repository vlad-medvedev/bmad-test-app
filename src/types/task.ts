export type TaskStatus = "todo" | "in_progress" | "done";
export type TaskPriority = "low" | "medium" | "high";
export type TaskSort = "newest" | "oldest" | "priority";

export interface Task {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  tags: string[];
  assignee: string;
  createdAt: string;
  updatedAt: string;
}

export interface TaskQuery {
  q?: string;
  status?: TaskStatus | "all";
  priority?: TaskPriority | "all";
  sort?: TaskSort;
  limit?: number;
}

export interface TaskListResponse {
  items: Task[];
  total: number;
}

export interface CreateTaskInput {
  title: string;
  description?: string;
  priority?: TaskPriority;
  tags?: string[];
  assignee?: string;
}

export interface UpdateTaskInput {
  title?: string;
  description?: string;
  status?: TaskStatus;
  priority?: TaskPriority;
  tags?: string[];
  assignee?: string;
}

export interface DashboardStats {
  total: number;
  todo: number;
  inProgress: number;
  done: number;
  completionRate: number;
  byPriority: Record<TaskPriority, number>;
  lastSevenDays: { date: string; created: number; closed: number }[];
}

export const STATUS_LABELS: Record<TaskStatus, string> = {
  todo: "К выполнению",
  in_progress: "В работе",
  done: "Готово",
};

export const PRIORITY_LABELS: Record<TaskPriority, string> = {
  low: "Низкий",
  medium: "Средний",
  high: "Высокий",
};

export const SORT_LABELS: Record<TaskSort, string> = {
  newest: "Сначала новые",
  oldest: "Сначала старые",
  priority: "По приоритету",
};

export const STATUSES: TaskStatus[] = ["todo", "in_progress", "done"];
export const PRIORITIES: TaskPriority[] = ["low", "medium", "high"];
