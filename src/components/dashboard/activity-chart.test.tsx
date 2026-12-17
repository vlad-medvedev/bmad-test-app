import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClientProvider } from "@tanstack/react-query";
import { afterEach, describe, expect, it, vi } from "vitest";
import { createQueryClient } from "@/lib/query/query-client";
import { ActivityChart } from "./activity-chart";

function json(body: unknown, ok = true, status = 200) {
  return { ok, status, json: async () => body };
}

const stats = {
  total: 2,
  todo: 1,
  inProgress: 0,
  done: 1,
  completionRate: 50,
  byPriority: { low: 0, medium: 1, high: 1 },
  lastSevenDays: [
    { date: "2026-01-01", created: 1, closed: 0 },
    { date: "2026-01-02", created: 0, closed: 1 },
  ],
};

function renderChart() {
  const queryClient = createQueryClient();
  queryClient.setDefaultOptions({ queries: { retry: 0 } });

  return render(
    <QueryClientProvider client={queryClient}>
      <ActivityChart />
    </QueryClientProvider>,
  );
}

describe("ActivityChart", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("рисует график с данными из ответа", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(() => Promise.resolve(json(stats))),
    );

    renderChart();

    expect(
      await screen.findByRole("img", { name: /Создано и закрыто задач по дням/ }),
    ).toBeInTheDocument();
    expect(screen.getByText("Активность за 7 дней")).toBeInTheDocument();
  });

  it("держит скелетон до ответа", () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(() => new Promise(() => undefined)),
    );

    const view = renderChart();

    expect(view.container.querySelector("[aria-hidden='true']")).toBeInTheDocument();
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
  });

  it("при ошибке показывает сообщение вместо вечного скелетона", async () => {
    const user = userEvent.setup();
    const fetchMock = vi.fn(() =>
      Promise.resolve(json({ error: "Статистика упала" }, false, 500)),
    );
    vi.stubGlobal("fetch", fetchMock);

    const view = renderChart();

    expect(await screen.findByRole("alert")).toHaveTextContent("Статистика упала");
    expect(view.container.querySelector("[aria-hidden='true']")).not.toBeInTheDocument();

    const before = fetchMock.mock.calls.length;
    await user.click(screen.getByRole("button", { name: "Повторить" }));
    await waitFor(() => expect(fetchMock.mock.calls.length).toBeGreaterThan(before));
  });
});
