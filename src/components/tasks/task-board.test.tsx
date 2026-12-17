import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClientProvider } from "@tanstack/react-query";
import { afterEach, describe, expect, it, vi } from "vitest";
import { createQueryClient } from "@/lib/query/query-client";
import { RootStore } from "@/stores/root-store";
import { StoreProvider } from "@/stores/store-provider";
import type { Task } from "@/types/task";
import { TaskBoard } from "./task-board";

function makeTask(overrides: Partial<Task> = {}): Task {
  return {
    id: "tsk-1",
    title: "Проверить чанки",
    description: "Открыть Network",
    status: "in_progress",
    priority: "high",
    tags: ["perf"],
    assignee: "Вика",
    createdAt: "2026-01-01T10:00:00.000Z",
    updatedAt: "2026-01-01T10:00:00.000Z",
    ...overrides,
  };
}

function json(body: unknown, ok = true, status = 200) {
  return { ok, status, json: async () => body };
}

interface FetchPlan {
  list?: Task[];
  patch?: () => Promise<unknown>;
  del?: () => Promise<unknown>;
  post?: () => Promise<unknown>;
}

function stubFetch(plan: FetchPlan) {
  const fetchMock = vi.fn((url: string, init?: RequestInit) => {
    const method = init?.method ?? "GET";
    if (url.startsWith("/api/tasks?") || url === "/api/tasks") {
      if (method === "POST") {
        return plan.post?.() ?? Promise.resolve(json(makeTask(), true, 201));
      }
      return Promise.resolve(json({ items: plan.list ?? [], total: plan.list?.length ?? 0 }));
    }
    if (method === "PATCH") return plan.patch?.() ?? Promise.resolve(json(makeTask()));
    if (method === "DELETE") return plan.del?.() ?? Promise.resolve(json(null, true, 204));
    return Promise.resolve(json({}));
  });

  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

function renderBoard(store = new RootStore()) {
  const queryClient = createQueryClient();
  queryClient.setDefaultOptions({ queries: { retry: 0 }, mutations: { retry: 0 } });

  render(
    <QueryClientProvider client={queryClient}>
      <StoreProvider store={store}>
        <TaskBoard />
      </StoreProvider>
    </QueryClientProvider>,
  );

  return { queryClient, store };
}

describe("TaskBoard — FR-1 откат статуса", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("возвращает статус и показывает ошибку при сбое PATCH", async () => {
    const user = userEvent.setup();
    stubFetch({
      list: [makeTask()],
      patch: () =>
        Promise.resolve(json({ error: "Сервер упал" }, false, 500)),
    });

    renderBoard();

    const title = await screen.findByRole("heading", { name: "Проверить чанки" });
    expect(title).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /Отметить готовой/ }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Сервер упал");
    // Откат: после ошибки задача снова «В работе» — бейдж, а не подпись кнопки.
    expect(await screen.findByText("В работе", { selector: "span" })).toBeInTheDocument();
    expect(screen.queryByText("Готово", { selector: "span" })).not.toBeInTheDocument();
  });
});

describe("TaskBoard — FR-3 уход из фильтра", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("после смены статуса задача исчезает из отфильтрованного списка", async () => {
    const user = userEvent.setup();
    const refetchList: Task[][] = [[makeTask()], []];
    let call = 0;

    vi.stubGlobal(
      "fetch",
      vi.fn((url: string, init?: RequestInit) => {
        const method = init?.method ?? "GET";
        if (method === "PATCH") return Promise.resolve(json(makeTask({ status: "done" })));
        const batch = refetchList[Math.min(call, refetchList.length - 1)];
        call += 1;
        return Promise.resolve(json({ items: batch, total: batch.length }));
      }),
    );

    const store = new RootStore();
    store.taskFilter.setStatus("in_progress");
    renderBoard(store);

    await screen.findByRole("heading", { name: "Проверить чанки" });
    await user.click(screen.getByRole("button", { name: /Отметить готовой/ }));

    await waitFor(() =>
      expect(
        screen.queryByRole("heading", { name: "Проверить чанки" }),
      ).not.toBeInTheDocument(),
    );
    expect(screen.getByText("Ничего не найдено")).toBeInTheDocument();
  });
});

describe("TaskBoard — FR-4 удаление", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("спрашивает подтверждение и не удаляет при отмене", async () => {
    const user = userEvent.setup();
    const fetchMock = stubFetch({ list: [makeTask()] });

    renderBoard();

    await screen.findByRole("heading", { name: "Проверить чанки" });
    await user.click(screen.getByRole("button", { name: /Удалить задачу/ }));

    expect(screen.getByRole("alertdialog")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Отмена" }));

    expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
    expect(fetchMock.mock.calls.some(([, init]) => init?.method === "DELETE")).toBe(false);
  });

  it("удаляет после подтверждения", async () => {
    const user = userEvent.setup();
    const fetchMock = stubFetch({ list: [makeTask()] });

    renderBoard();

    await screen.findByRole("heading", { name: "Проверить чанки" });
    await user.click(screen.getByRole("button", { name: /Удалить задачу/ }));
    await user.click(screen.getByRole("button", { name: "Удалить" }));

    await waitFor(() =>
      expect(fetchMock.mock.calls.some(([, init]) => init?.method === "DELETE")).toBe(true),
    );
  });
});

describe("TaskBoard — FR-2 создание за фильтром", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("сообщает, что задача скрыта фильтрами, и предлагает сброс", async () => {
    const user = userEvent.setup();
    stubFetch({ list: [], post: () => Promise.resolve(json(makeTask({ status: "todo" }), true, 201)) });

    const store = new RootStore();
    renderBoard(store);

    await user.selectOptions(screen.getByLabelText("Приоритет", { selector: "#task-priority" }), "high");
    await user.type(screen.getByLabelText("Название"), "Новая задача");
    await user.click(screen.getByRole("button", { name: "Добавить задачу" }));

    expect(
      await screen.findByText(/скрыта текущими фильтрами/),
    ).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Сбросить фильтры" }));
    expect(store.taskFilter.priority).toBe("all");
  });
});
