import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { BundlePlayground } from "./bundle-playground";

describe("BundlePlayground", () => {
  it("показывает слайдер границы и кнопку расчёта", () => {
    render(<BundlePlayground />);

    expect(screen.getByLabelText(/Верхняя граница перебора/)).toHaveValue("250000");
    expect(screen.getByRole("button", { name: "Посчитать простые числа" })).toBeInTheDocument();
  });

  it("после клика показывает результат с количеством и временем", async () => {
    const user = userEvent.setup();
    render(<BundlePlayground />);

    await user.click(screen.getByRole("button", { name: "Посчитать простые числа" }));

    const result = await screen.findByText(/Найдено/, { selector: "p" }, { timeout: 10_000 });
    expect(result.textContent).toMatch(/\d/);
    expect(result.textContent).toMatch(/мс/);
  }, 15_000);
});
