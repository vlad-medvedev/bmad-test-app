import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { PageHeader } from "./page-header";

describe("PageHeader", () => {
  it("показывает надзаголовок, заголовок и описание", () => {
    render(<PageHeader eyebrow="Экран 2" title="Задачи" description="Список и фильтры" />);

    expect(screen.getByText("Экран 2")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Задачи" })).toBeInTheDocument();
    expect(screen.getByText("Список и фильтры")).toBeInTheDocument();
  });
});
