import { makeAutoObservable } from "mobx";
import type { TaskPriority, TaskQuery, TaskSort, TaskStatus } from "@/types/task";

export type StatusFilter = TaskStatus | "all";
export type PriorityFilter = TaskPriority | "all";

/**
 * Клиентский UI-стейт экрана задач. Живёт в MobX, потому что это
 * «состояние взаимодействия» (что ввёл пользователь, что выбрано),
 * а не данные с сервера — те принадлежат React Query.
 */
export class TaskFilterStore {
  query = "";
  status: StatusFilter = "all";
  priority: PriorityFilter = "all";
  sort: TaskSort = "newest";

  constructor() {
    makeAutoObservable(this, {}, { autoBind: true });
  }

  setQuery(value: string): void {
    this.query = value;
  }

  setStatus(value: StatusFilter): void {
    this.status = value;
  }

  setPriority(value: PriorityFilter): void {
    this.priority = value;
  }

  setSort(value: TaskSort): void {
    this.sort = value;
  }

  reset(): void {
    this.query = "";
    this.status = "all";
    this.priority = "all";
    this.sort = "newest";
  }

  get activeFilterCount(): number {
    let count = 0;
    if (this.query.trim()) count += 1;
    if (this.status !== "all") count += 1;
    if (this.priority !== "all") count += 1;
    if (this.sort !== "newest") count += 1;
    return count;
  }

  get isFiltered(): boolean {
    return this.activeFilterCount > 0;
  }

  /** Мемоизированный запрос — стабильный ключ для React Query. */
  get queryParams(): TaskQuery {
    return {
      q: this.query.trim() || undefined,
      status: this.status,
      priority: this.priority,
      sort: this.sort,
    };
  }
}
