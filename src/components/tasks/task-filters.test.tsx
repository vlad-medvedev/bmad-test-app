import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { RootStore } from "@/stores/root-store";
import { StoreProvider } from "@/stores/store-provider";
import { TaskFilters } from "./task-filters";

function renderFilters(resultCount?: number) {
  const store = new RootStore();

  render(
    <StoreProvider store={store}>
      <TaskFilters resultCount={resultCount} isFetching={false} />
    </StoreProvider>,
  );

  return store;
}

describe("TaskFilters", () => {
  it("показывает количество найденных задач", () => {
    renderFilters(7);
    expect(screen.getByText("7")).toBeInTheDocument();
  });

  it("показывает «—», пока первого ответа нет", () => {
    renderFilters(undefined);
    expect(screen.getByText("—")).toBeInTheDocument();
  });

  it("показывает 0, когда сервер вернул пустой список", () => {
    renderFilters(0);
    expect(screen.getByText("0")).toBeInTheDocument();
  });

  it("пишет поисковый запрос в стор", async () => {
    const user = userEvent.setup();
    const store = renderFilters(10);

    await user.type(screen.getByRole("searchbox", { name: "Поиск задач" }), "next");

    expect(store.taskFilter.query).toBe("next");
  });

  it("переключает статус кнопками-сегментами", async () => {
    const user = userEvent.setup();
    const store = renderFilters(10);

    const inProgress = screen.getByRole("button", { name: "В работе" });
    await user.click(inProgress);

    expect(store.taskFilter.status).toBe("in_progress");
    expect(inProgress).toHaveAttribute("aria-pressed", "true");
  });

  it("кнопка сброса появляется только при активных фильтрах", async () => {
    const user = userEvent.setup();
    const store = renderFilters(10);

    expect(screen.queryByRole("button", { name: "Сбросить" })).not.toBeInTheDocument();

    await user.selectOptions(screen.getByLabelText("Приоритет"), "high");
    expect(store.taskFilter.priority).toBe("high");

    await user.click(screen.getByRole("button", { name: "Сбросить" }));
    expect(store.taskFilter.priority).toBe("all");
  });
});
