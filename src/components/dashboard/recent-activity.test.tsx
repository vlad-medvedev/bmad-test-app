import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { QueryClientProvider } from "@tanstack/react-query";
import { createQueryClient } from "@/lib/query/query-client";
import { RecentActivity } from "./recent-activity";

vi.mock("next/link", () => ({
  default: ({ href, children }: { href: string; children: React.ReactNode }) => (
    <a href={href}>{children}</a>
  ),
}));

function json(body: unknown, ok = true, status = 200) {
  return { ok, status, json: async () => body };
}

function renderRecent() {
  const queryClient = createQueryClient();
  queryClient.setDefaultOptions({ queries: { retry: 0 } });

  render(
    <QueryClientProvider client={queryClient}>
      <RecentActivity />
    </QueryClientProvider>,
  );
}

const task = {
  id: "tsk-1",
  title: "Оптимизация бандла",
  description: "",
  status: "todo" as const,
  priority: "medium" as const,
  tags: [],
  assignee: "Вика",
  createdAt: "2026-01-01T10:00:00.000Z",
  updatedAt: "2026-01-01T10:00:00.000Z",
};

describe("RecentActivity", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("показывает задачи из ответа и ссылку на все", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(() => Promise.resolve(json({ items: [task], total: 1 }))),
    );

    renderRecent();

    expect(await screen.findByText("Оптимизация бандла")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Все задачи/ })).toHaveAttribute("href", "/tasks");
  });

  it("показывает пустое состояние, когда задач нет", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(() => Promise.resolve(json({ items: [], total: 0 }))),
    );

    renderRecent();

    expect(await screen.findByText("Задач пока нет.")).toBeInTheDocument();
  });

  it("показывает ошибку с текстом сервера", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(() => Promise.resolve(json({ error: "Список недоступен" }, false, 500))),
    );

    renderRecent();

    expect(await screen.findByRole("alert")).toHaveTextContent("Список недоступен");
  });
});
