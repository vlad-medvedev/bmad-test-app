import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { SiteHeader } from "./site-header";

vi.mock("next/link", () => ({
  default: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
}));

let pathname = "/";
vi.mock("next/navigation", () => ({
  usePathname: () => pathname,
}));

describe("SiteHeader", () => {
  it("ведёт на все четыре экрана", () => {
    pathname = "/";
    render(<SiteHeader />);

    expect(screen.getByRole("link", { name: "Обзор" })).toHaveAttribute("href", "/");
    expect(screen.getByRole("link", { name: "Дашборд" })).toHaveAttribute("href", "/dashboard");
    expect(screen.getByRole("link", { name: "Задачи" })).toHaveAttribute("href", "/tasks");
    expect(screen.getByRole("link", { name: "Производительность" })).toHaveAttribute("href", "/lab");
  });

  it("помечает текущую страницу", () => {
    pathname = "/tasks";
    render(<SiteHeader />);

    expect(screen.getByRole("link", { name: "Задачи" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: "Дашборд" })).not.toHaveAttribute("aria-current");
  });
});
