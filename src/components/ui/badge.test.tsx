import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Badge } from "./badge";

describe("Badge", () => {
  it("по умолчанию нейтральный и без точки", () => {
    render(<Badge>Готово</Badge>);

    expect(screen.getByText("Готово")).toBeInTheDocument();
    expect(screen.queryByText("•")).not.toBeInTheDocument();
  });

  it("принимает тон и точку", () => {
    const { container } = render(
      <Badge tone="success" dot>
        Готово
      </Badge>,
    );

    expect(container.querySelector("span span")).toBeInTheDocument();
  });
});
