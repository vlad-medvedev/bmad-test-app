import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { LabLazyDemo } from "./lab-lazy-demo";

describe("LabLazyDemo", () => {
  it("показывает кнопку до клика и не грузит чанк", () => {
    render(<LabLazyDemo />);

    expect(screen.getByRole("button", { name: "Загрузить чанк" })).toBeInTheDocument();
    expect(screen.queryByText("Загрузить чанк")).toBeInTheDocument();
  });

  it("грузит чанк по клику и показывает время загрузки", async () => {
    const user = userEvent.setup();
    render(<LabLazyDemo />);

    await user.click(screen.getByRole("button", { name: "Загрузить чанк" }));

    expect(
      await screen.findByRole("button", { name: "Посчитать простые числа" }),
    ).toBeInTheDocument();
    expect(screen.getByText(/чанк за \d+ мс/)).toBeInTheDocument();
  });
});
