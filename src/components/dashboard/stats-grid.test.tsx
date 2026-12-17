import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClientProvider } from "@tanstack/react-query";
import { afterEach, describe, expect, it, vi } from "vitest";
import { createQueryClient } from "@/lib/query/query-client";
import { StatsGrid } from "./stats-grid";

const stats = {
  total: 10,
  todo: 4,
  inProgress: 3,
  done: 3,
  completionRate: 30,
  byPriority: { low: 2, medium: 4, high: 4 },
  lastSevenDays: [],
};

function json(body: unknown, ok = true, status = 200) {
  return { ok, status, json: async () => body };
}

function renderGrid() {
  const queryClient = createQueryClient();
  queryClient.setDefaultOptions({ queries: { retry: 0 } });

  return render(
    <QueryClientProvider client={queryClient}>
      <StatsGrid />
    </QueryClientProvider>,
  );
}

describe("StatsGrid", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("показывает «—» до ответа и честный 0 после ответа с нулями", async () => {
    let resolveFetch!: (value: unknown) => void;
    vi.stubGlobal(
      "fetch",
      vi.fn(
        () =>
          new Promise((done) => {
            resolveFetch = done;
          }),
      ),
    );

    renderGrid();
    expect(screen.getAllByText("—")).toHaveLength(4);

    resolveFetch(
      json({ ...stats, total: 0, todo: 0, inProgress: 0, done: 0, completionRate: 0 }),
    );

    await waitFor(() => expect(screen.getAllByText("0")).toHaveLength(4));
    expect(screen.getByText("0%")).toBeInTheDocument();
  });

  it("показывает значения из ответа", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(() => Promise.resolve(json(stats))),
    );

    renderGrid();

    await waitFor(() => expect(screen.getByText("30%")).toBeInTheDocument());
    expect(screen.getByText("10")).toBeInTheDocument();
  });

  it("описывает прогресс для скринридера", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(() => Promise.resolve(json(stats))),
    );

    renderGrid();

    // Атрибуты читаем после ответа: до него прогресс честно равен 0.
    await waitFor(() =>
      expect(
        screen.getByRole("progressbar", { name: "Доля выполненных задач" }),
      ).toHaveAttribute("aria-valuenow", "30"),
    );
    expect(
      screen.getByRole("progressbar", { name: "Доля выполненных задач" }),
    ).toHaveAttribute("aria-valuetext", "30% задач выполнено");
  });

  it("показывает ошибку с повтором, когда /api/stats недоступен", async () => {
    const user = userEvent.setup();
    const fetchMock = vi.fn(() =>
      Promise.resolve(json({ error: "Сервер недоступен" }, false, 500)),
    );
    vi.stubGlobal("fetch", fetchMock);

    renderGrid();

    expect(await screen.findByRole("alert")).toHaveTextContent("Сервер недоступен");
    const before = fetchMock.mock.calls.length;

    await user.click(screen.getByRole("button", { name: "Повторить" }));

    await waitFor(() => expect(fetchMock.mock.calls.length).toBeGreaterThan(before));
  });
});
