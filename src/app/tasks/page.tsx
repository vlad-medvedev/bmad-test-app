import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { TaskBoard } from "@/components/tasks/task-board";

export const metadata: Metadata = {
  title: "Задачи",
};

export default function TasksPage() {
  return (
    <>
      <PageHeader
        eyebrow="Экран 2"
        title="Задачи"
        description="Фильтры — состояние MobX, список и мутации — React Query. Переключение статуса оптимистичное: UI меняется до ответа сервера."
      />
      <TaskBoard />
    </>
  );
}
