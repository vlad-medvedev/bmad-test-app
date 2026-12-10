import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { Task } from "@/types/task";
import { TaskItem } from "./task-item";

const task: Task = {
  id: "tsk-42",
  title: "Проверить чанки",
  description: "Открыть Network и убедиться, что график грузится отдельно.",
  status: "todo",
  priority: "high",
  tags: ["perf"],
  assignee: "Вика",
  createdAt: "2026-01-01T10:00:00.000Z",
  updatedAt: "2026-01-01T10:00:00.000Z",
};

function renderItem(overrides: Partial<Task> = {}) {
  const onStatusChange = vi.fn();
  const onDelete = vi.fn();

  render(
    <ul>
      <TaskItem
        task={{ ...task, ...overrides }}
        onStatusChange={onStatusChange}
        onDelete={onDelete}
        isUpdating={false}
        isDeleting={false}
      />
    </ul>,
  );

  return { onStatusChange, onDelete };
}

describe("TaskItem", () => {
  it("показывает заголовок, статус, приоритет и исполнителя", () => {
    renderItem();

    expect(screen.getByRole("heading", { name: "Проверить чанки" })).toBeInTheDocument();
    expect(screen.getByText("К выполнению")).toBeInTheDocument();
    expect(screen.getByText("Высокий")).toBeInTheDocument();
    expect(screen.getByText("Вика")).toBeInTheDocument();
    expect(screen.getByText("#perf")).toBeInTheDocument();
  });

  it("переключает статус по клику на круг", async () => {
    const user = userEvent.setup();
    const { onStatusChange } = renderItem();

    await user.click(screen.getByRole("button", { name: /Взять в работу/ }));

    expect(onStatusChange).toHaveBeenCalledWith("tsk-42", "in_progress");
  });

  it("из «В работе» ведёт в «Готово»", async () => {
    const user = userEvent.setup();
    const { onStatusChange } = renderItem({ status: "in_progress" });

    await user.click(screen.getByRole("button", { name: /Отметить готовой/ }));

    expect(onStatusChange).toHaveBeenCalledWith("tsk-42", "done");
  });

  it("удаляет задачу по кнопке", async () => {
    const user = userEvent.setup();
    const { onDelete } = renderItem();

    await user.click(screen.getByRole("button", { name: /Удалить задачу/ }));

    expect(onDelete).toHaveBeenCalledWith("tsk-42");
  });
});
