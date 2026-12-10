import { describe, expect, it, vi } from "vitest";
import { ApiError, buildTasksPath, tasksApi } from "./tasks";

describe("buildTasksPath", () => {
  it("возвращает голый путь без фильтров", () => {
    expect(buildTasksPath()).toBe("/api/tasks");
    expect(buildTasksPath({ status: "all", priority: "all", sort: "newest" })).toBe(
      "/api/tasks",
    );
  });

  it("сериализует поиск, статус, приоритет и сортировку", () => {
    const path = buildTasksPath({
      q: "  next ",
      status: "in_progress",
      priority: "high",
      sort: "priority",
    });

    expect(path).toBe("/api/tasks?q=next&status=in_progress&priority=high&sort=priority");
  });

  it("добавляет limit в том же порядке", () => {
    expect(buildTasksPath({ q: "ui", limit: 5 })).toBe("/api/tasks?q=ui&limit=5");
  });
});

describe("tasksApi", () => {
  it("превращает не-2xx ответ в ApiError с текстом сервера", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: false,
        status: 422,
        json: async () => ({ error: "Название задачи обязательно" }),
      } satisfies Partial<Response>),
    );

    await expect(tasksApi.create({ title: "x" })).rejects.toEqual(
      new ApiError("Название задачи обязательно", 422),
    );
  });

  it("удаляет задачу и не парсит пустое тело", async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, status: 204 });
    vi.stubGlobal("fetch", fetchMock);

    await expect(tasksApi.remove("tsk-1")).resolves.toBeUndefined();
    expect(fetchMock).toHaveBeenCalledWith("/api/tasks/tsk-1", { method: "DELETE" });
  });
});
