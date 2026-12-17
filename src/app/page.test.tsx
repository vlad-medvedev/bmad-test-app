import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import HomePage from "./page";

vi.mock("next/link", () => ({
  default: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
}));

describe("HomePage", () => {
  it("ведёт на все четыре экрана", () => {
    render(<HomePage />);

    expect(screen.getAllByRole("link").map((link) => link.getAttribute("href"))).toEqual(
      expect.arrayContaining(["/dashboard", "/tasks", "/lab"]),
    );
  });

  it("рассказывает про стек и BMAD", () => {
    render(<HomePage />);

    expect(screen.getByRole("heading", { name: "Что под капотом" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /Проект идёт по BMAD/ })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /Стек, собранный целиком/ })).toBeInTheDocument();
  });
});
