import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import LabPage from "./page";

describe("LabPage", () => {
  it("показывает все приёмы со ссылками на файлы", () => {
    render(<LabPage />);

    expect(screen.getByRole("heading", { name: "Производительность" })).toBeInTheDocument();
    expect(screen.getByText("Разделение по маршрутам")).toBeInTheDocument();
    // Две карточки ссылаются на один файл (маршруты и динамический импорт).
    expect(screen.getAllByText("src/app/dashboard/page.tsx").length).toBeGreaterThan(0);
    expect(screen.getByText("ANALYZE=true next build")).toBeInTheDocument();
  });

  it("включает демо ленивой загрузки", () => {
    render(<LabPage />);

    expect(screen.getByRole("button", { name: "Загрузить чанк" })).toBeInTheDocument();
  });
});
