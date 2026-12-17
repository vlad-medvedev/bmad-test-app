import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { SiteFooter } from "./site-footer";

describe("SiteFooter", () => {
  it("перечисляет стек и назначение стенда", () => {
    render(<SiteFooter />);

    expect(screen.getByText(/Next\.js 16/)).toBeInTheDocument();
    expect(screen.getByText(/прогона BMAD-цикла/)).toBeInTheDocument();
  });
});
