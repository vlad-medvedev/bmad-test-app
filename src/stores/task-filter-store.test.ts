import { describe, expect, it } from "vitest";
import { TaskFilterStore } from "./task-filter-store";

describe("TaskFilterStore", () => {
  it("стартует без активных фильтров", () => {
    const store = new TaskFilterStore();

    expect(store.isFiltered).toBe(false);
    expect(store.activeFilterCount).toBe(0);
    expect(store.queryParams).toEqual({
      q: undefined,
      status: "all",
      priority: "all",
      sort: "newest",
    });
  });

  it("считает активные фильтры и обрезает поисковый запрос", () => {
    const store = new TaskFilterStore();

    store.setQuery("  next  ");
    store.setStatus("in_progress");
    store.setPriority("high");

    expect(store.activeFilterCount).toBe(3);
    expect(store.isFiltered).toBe(true);
    expect(store.queryParams).toEqual({
      q: "next",
      status: "in_progress",
      priority: "high",
      sort: "newest",
    });
  });

  it("не считает пробельный запрос фильтром", () => {
    const store = new TaskFilterStore();
    store.setQuery("   ");

    expect(store.isFiltered).toBe(false);
    expect(store.queryParams.q).toBeUndefined();
  });

  it("сбрасывает состояние в исходное", () => {
    const store = new TaskFilterStore();
    store.setQuery("ui");
    store.setStatus("done");
    store.setPriority("low");
    store.setSort("oldest");

    store.reset();

    expect(store.activeFilterCount).toBe(0);
    expect(store.query).toBe("");
    expect(store.sort).toBe("newest");
  });
});
