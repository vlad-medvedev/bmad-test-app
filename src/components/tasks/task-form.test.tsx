import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { PRIORITIES, PRIORITY_LABELS, SORT_LABELS } from "@/types/task";
import { TaskForm } from "./task-form";
import { QueryClientProvider } from "@tanstack/react-query";
import { createQueryClient } from "@/lib/query/query-client";

function renderForm() {
  const queryClient = createQueryClient();
  queryClient.setDefaultOptions({ queries: { retry: 0 } });

  render(
    <QueryClientProvider client={queryClient}>
      <TaskForm />
    </QueryClientProvider>,
  );
}

describe("TaskForm", () => {
  it("рендерит все поля и кнопку отправки", () => {
    renderForm();

    expect(screen.getByLabelText("Название")).toBeInTheDocument();
    expect(screen.getByLabelText("Описание")).toBeInTheDocument();
    expect(screen.getByLabelText("Исполнитель")).toBeInTheDocument();
    expect(screen.getByLabelText("Теги через запятую")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Добавить задачу" })).toBeInTheDocument();
  });

  it("по умолчанию выбран средний приоритет", () => {
    renderForm();

    expect(screen.getByLabelText("Приоритет")).toHaveValue("medium");
  });

  it("предлагает все приоритеты в списке", () => {
    renderForm();

    const select = screen.getByLabelText("Приоритет");
    for (const priority of PRIORITIES) {
      expect(select).toHaveTextContent(PRIORITY_LABELS[priority]);
    }
    expect(Object.keys(SORT_LABELS)).toHaveLength(3);
  });
});
