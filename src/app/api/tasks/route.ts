import { NextResponse } from "next/server";
import { createTask, listTasks } from "@/server/task-store";
import type { CreateTaskInput, TaskPriority, TaskQuery, TaskSort, TaskStatus } from "@/types/task";

const STATUSES: TaskStatus[] = ["todo", "in_progress", "done"];
const PRIORITIES: TaskPriority[] = ["low", "medium", "high"];
const SORTS: TaskSort[] = ["newest", "oldest", "priority"];

function pick<T extends string>(value: string | null, allowed: readonly T[]): T | undefined {
  return value && (allowed as readonly string[]).includes(value) ? (value as T) : undefined;
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const limit = Number(searchParams.get("limit"));

  const query: TaskQuery = {
    q: searchParams.get("q") ?? undefined,
    status: pick(searchParams.get("status"), STATUSES) ?? "all",
    priority: pick(searchParams.get("priority"), PRIORITIES) ?? "all",
    sort: pick(searchParams.get("sort"), SORTS) ?? "newest",
    limit: Number.isFinite(limit) && limit > 0 ? limit : undefined,
  };

  return NextResponse.json(listTasks(query));
}

export async function POST(request: Request) {
  let body: Partial<CreateTaskInput>;

  try {
    body = (await request.json()) as Partial<CreateTaskInput>;
  } catch {
    return NextResponse.json({ error: "Ожидался JSON" }, { status: 400 });
  }

  if (!body.title || typeof body.title !== "string" || body.title.trim().length < 3) {
    return NextResponse.json(
      { error: "Название задачи обязательно и должно быть не короче 3 символов" },
      { status: 422 },
    );
  }

  const priority = pick(body.priority ?? null, PRIORITIES);
  const task = createTask({
    title: body.title,
    description: body.description,
    priority,
    tags: Array.isArray(body.tags) ? body.tags.slice(0, 5) : [],
    assignee: body.assignee,
  });

  return NextResponse.json(task, { status: 201 });
}
