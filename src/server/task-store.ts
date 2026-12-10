import { randomUUID } from "node:crypto";
import type {
  CreateTaskInput,
  DashboardStats,
  Task,
  TaskPriority,
  TaskQuery,
  TaskStatus,
  UpdateTaskInput,
} from "@/types/task";

/**
 * In-memory «база» стенда. Данные живут в модуле сервера и сбрасываются
 * при перезапуске dev-сервера — этого достаточно, чтобы прогнать
 * React Query, мутации и оптимистичные обновления без внешней БД.
 */
const day = 24 * 60 * 60 * 1000;
const now = Date.now();

function iso(daysAgo: number): string {
  return new Date(now - daysAgo * day).toISOString();
}

const seed: Task[] = [
  {
    id: "tsk-1",
    title: "Собрать каркас Next.js 16",
    description: "App Router, TypeScript strict, SCSS-модули, дизайн-токены.",
    status: "done",
    priority: "high",
    tags: ["next", "setup"],
    assignee: "Аня",
    createdAt: iso(9),
    updatedAt: iso(8),
  },
  {
    id: "tsk-2",
    title: "Подключить MobX и React Query",
    description: "Разделить серверное состояние и клиентский UI-стейт.",
    status: "done",
    priority: "high",
    tags: ["state"],
    assignee: "Борис",
    createdAt: iso(8),
    updatedAt: iso(6),
  },
  {
    id: "tsk-3",
    title: "Экран задач с фильтрами",
    description: "Поиск, статус, приоритет и сортировка — состояние в MobX.",
    status: "in_progress",
    priority: "high",
    tags: ["ui", "tasks"],
    assignee: "Аня",
    createdAt: iso(6),
    updatedAt: iso(2),
  },
  {
    id: "tsk-4",
    title: "Дашборд со статистикой",
    description: "React Query + ленивый график через next/dynamic.",
    status: "in_progress",
    priority: "medium",
    tags: ["ui", "perf"],
    assignee: "Вика",
    createdAt: iso(5),
    updatedAt: iso(1),
  },
  {
    id: "tsk-5",
    title: "Тесты на Vitest + RTL",
    description: "Стор фильтров, элементы списка и клиент API.",
    status: "todo",
    priority: "high",
    tags: ["tests"],
    assignee: "Борис",
    createdAt: iso(4),
    updatedAt: iso(4),
  },
  {
    id: "tsk-6",
    title: "Оптимизация бандла",
    description: "Анализатор, динамические импорты, контроль размера first load JS.",
    status: "todo",
    priority: "medium",
    tags: ["perf"],
    assignee: "Вика",
    createdAt: iso(3),
    updatedAt: iso(3),
  },
  {
    id: "tsk-7",
    title: "Проверить адаптивность",
    description: "Брейкпоинты 640 / 900 / 1200, сетка карточек и панель фильтров.",
    status: "todo",
    priority: "low",
    tags: ["ui"],
    assignee: "Аня",
    createdAt: iso(2),
    updatedAt: iso(2),
  },
  {
    id: "tsk-8",
    title: "Скелетоны загрузки",
    description: "Placeholder-состояния для списка и статистики.",
    status: "todo",
    priority: "low",
    tags: ["ui", "ux"],
    assignee: "Вика",
    createdAt: iso(1),
    updatedAt: iso(1),
  },
  {
    id: "tsk-9",
    title: "Задокументировать решения",
    description: "ARCHITECTURE.md: почему Next + Vite-Vitest, где граница MobX/Query.",
    status: "todo",
    priority: "medium",
    tags: ["docs"],
    assignee: "Борис",
    createdAt: iso(1),
    updatedAt: iso(1),
  },
  {
    id: "tsk-10",
    title: "Прогнать BMAD-цикл",
    description: "Brief → PRD → архитектура → эпики → спринт → build.",
    status: "todo",
    priority: "high",
    tags: ["bmad"],
    assignee: "Команда",
    createdAt: iso(0),
    updatedAt: iso(0),
  },
];

let tasks: Task[] = structuredClone(seed);

const priorityWeight: Record<TaskPriority, number> = { low: 1, medium: 2, high: 3 };

export function listTasks(query: TaskQuery = {}): { items: Task[]; total: number } {
  const q = query.q?.trim().toLowerCase() ?? "";
  const status = query.status ?? "all";
  const priority = query.priority ?? "all";
  const sort = query.sort ?? "newest";

  const filtered = tasks.filter((task) => {
    const matchesQuery =
      q.length === 0 ||
      task.title.toLowerCase().includes(q) ||
      task.description.toLowerCase().includes(q) ||
      task.tags.some((tag) => tag.toLowerCase().includes(q)) ||
      task.assignee.toLowerCase().includes(q);
    const matchesStatus = status === "all" || task.status === status;
    const matchesPriority = priority === "all" || task.priority === priority;
    return matchesQuery && matchesStatus && matchesPriority;
  });

  const sorted = [...filtered].sort((a, b) => {
    if (sort === "oldest") return a.createdAt.localeCompare(b.createdAt);
    if (sort === "priority") {
      const diff = priorityWeight[b.priority] - priorityWeight[a.priority];
      return diff !== 0 ? diff : b.createdAt.localeCompare(a.createdAt);
    }
    return b.createdAt.localeCompare(a.createdAt);
  });

  const items = typeof query.limit === "number" ? sorted.slice(0, query.limit) : sorted;
  return { items, total: filtered.length };
}

export function getTask(id: string): Task | undefined {
  return tasks.find((task) => task.id === id);
}

export function createTask(input: CreateTaskInput): Task {
  const timestamp = new Date().toISOString();
  const task: Task = {
    id: `tsk-${randomUUID().slice(0, 8)}`,
    title: input.title.trim(),
    description: input.description?.trim() ?? "",
    status: "todo",
    priority: input.priority ?? "medium",
    tags: input.tags ?? [],
    assignee: input.assignee?.trim() || "Не назначен",
    createdAt: timestamp,
    updatedAt: timestamp,
  };
  tasks = [task, ...tasks];
  return task;
}

export function updateTask(id: string, patch: UpdateTaskInput): Task | undefined {
  const existing = tasks.find((task) => task.id === id);
  if (!existing) return undefined;

  const updated: Task = {
    ...existing,
    ...patch,
    title: patch.title?.trim() ?? existing.title,
    description: patch.description?.trim() ?? existing.description,
    updatedAt: new Date().toISOString(),
  };
  tasks = tasks.map((task) => (task.id === id ? updated : task));
  return updated;
}

export function deleteTask(id: string): boolean {
  const before = tasks.length;
  tasks = tasks.filter((task) => task.id !== id);
  return tasks.length < before;
}

export function resetTasks(): void {
  tasks = structuredClone(seed);
}

export function getStats(): DashboardStats {
  const byStatus: Record<TaskStatus, number> = { todo: 0, in_progress: 0, done: 0 };
  const byPriority: Record<TaskPriority, number> = { low: 0, medium: 0, high: 0 };

  for (const task of tasks) {
    byStatus[task.status] += 1;
    byPriority[task.priority] += 1;
  }

  const lastSevenDays = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(now - (6 - index) * day);
    const key = date.toISOString().slice(0, 10);
    return {
      date: key,
      created: tasks.filter((task) => task.createdAt.slice(0, 10) === key).length,
      closed: tasks.filter(
        (task) => task.status === "done" && task.updatedAt.slice(0, 10) === key,
      ).length,
    };
  });

  return {
    total: tasks.length,
    todo: byStatus.todo,
    inProgress: byStatus.in_progress,
    done: byStatus.done,
    completionRate: tasks.length === 0 ? 0 : Math.round((byStatus.done / tasks.length) * 100),
    byPriority,
    lastSevenDays,
  };
}
