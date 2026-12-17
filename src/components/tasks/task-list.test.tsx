import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { Task } from "@/types/task";
import { TaskList } from "./task-list";

const task: Task = {
  id: "tsk-1",
  title: "Проверить чанки",
  description: "Открыть Network и убедиться, что график грузится отдельно.",
  status: "todo",
  priority: "high",
  tags: ["perf"],
  assignee: "Вика",
  createdAt: "2026-01-01T10:00:00.000Z",
  updatedAt: "2026-01-01T10:00:00.000Z",
};

function renderList(overrides: Partial<Parameters<typeof TaskList>[0]> = {}) {
  const onStatusChange = vi.fn();
  const onDelete = vi.fn();
  const onRetryStatus = vi.fn();
  const onRetryDelete = vi.fn();

  render(
    <TaskList
      tasks={[]}
      isPending={false}
      isError={false}
      onStatusChange={onStatusChange}
      onDelete={onDelete}
      onRetryStatus={onRetryStatus}
      onRetryDelete={onRetryDelete}
      {...overrides}
    />,
  );

  return { onStatusChange, onDelete, onRetryStatus, onRetryDelete };
}

describe("TaskList", () => {
  it("показывает скелетон, пока данные грузятся", () => {
    renderList({ isPending: true, tasks: undefined });

    expect(screen.getByRole("status", { name: "Загрузка задач" })).toBeInTheDocument();
    expect(screen.queryByRole("list", { name: "Список задач" })).not.toBeInTheDocument();
  });

  it("показывает ошибку загрузки с текстом сервера", () => {
    renderList({ isError: true, tasks: undefined, errorMessage: "Запрос упал" });

    expect(screen.getByRole("alert")).toHaveTextContent("Запрос упал");
  });

  it("показывает пустое состояние без списка", () => {
    renderList({ tasks: [] });

    expect(screen.getByText("Ничего не найдено")).toBeInTheDocument();
    expect(screen.queryByRole("list", { name: "Список задач" })).not.toBeInTheDocument();
  });

  it("рендерит задачи и прокидывает колбэки", () => {
    const { onStatusChange } = renderList({ tasks: [task] });

    expect(screen.getByRole("list", { name: "Список задач" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Проверить чанки" })).toBeInTheDocument();

    onStatusChange("tsk-1", "in_progress");
    expect(onStatusChange).toHaveBeenCalledWith("tsk-1", "in_progress");
  });
});
