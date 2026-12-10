import { NextResponse } from "next/server";
import { deleteTask, getTask, updateTask } from "@/server/task-store";
import type { TaskPriority, TaskStatus, UpdateTaskInput } from "@/types/task";

const STATUSES: TaskStatus[] = ["todo", "in_progress", "done"];
const PRIORITIES: TaskPriority[] = ["low", "medium", "high"];

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: RouteContext) {
  const { id } = await params;
  const task = getTask(id);
  if (!task) return NextResponse.json({ error: "Задача не найдена" }, { status: 404 });
  return NextResponse.json(task);
}

export async function PATCH(request: Request, { params }: RouteContext) {
  const { id } = await params;

  let body: UpdateTaskInput;
  try {
    body = (await request.json()) as UpdateTaskInput;
  } catch {
    return NextResponse.json({ error: "Ожидался JSON" }, { status: 400 });
  }

  if (body.status && !STATUSES.includes(body.status)) {
    return NextResponse.json({ error: "Неизвестный статус" }, { status: 422 });
  }
  if (body.priority && !PRIORITIES.includes(body.priority)) {
    return NextResponse.json({ error: "Неизвестный приоритет" }, { status: 422 });
  }
  if (body.title !== undefined && body.title.trim().length < 3) {
    return NextResponse.json({ error: "Слишком короткое название" }, { status: 422 });
  }

  const updated = updateTask(id, body);
  if (!updated) return NextResponse.json({ error: "Задача не найдена" }, { status: 404 });
  return NextResponse.json(updated);
}

export async function DELETE(_request: Request, { params }: RouteContext) {
  const { id } = await params;
  if (!deleteTask(id)) {
    return NextResponse.json({ error: "Задача не найдена" }, { status: 404 });
  }
  return new NextResponse(null, { status: 204 });
}
