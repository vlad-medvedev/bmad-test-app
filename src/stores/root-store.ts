import { makeAutoObservable } from "mobx";
import { TaskFilterStore } from "./task-filter-store";

export class RootStore {
  readonly taskFilter: TaskFilterStore;

  constructor() {
    this.taskFilter = new TaskFilterStore();
    makeAutoObservable(this, {}, { autoBind: true });
  }
}
