import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Badge } from "./badge";
import { Button } from "./button";

// Стори импортируют типы из пакета Storybook, которого пока нет в node_modules.
// Смоук проверяет сами примитивы, а не рантайм Storybook.
vi.mock("@storybook/react-vite", () => ({}));

describe("Примитивы, которые выставляются в Storybook", () => {
  it("Button поддерживает все варианты и размеры, включая загрузку", () => {
    const variants = ["primary", "secondary", "ghost", "danger"] as const;
    const sizes = ["sm", "md"] as const;

    for (const variant of variants) {
      for (const size of sizes) {
        const { unmount } = render(
          <Button variant={variant} size={size}>
            {`${variant}-${size}`}
          </Button>,
        );
        expect(screen.getByRole("button")).toHaveTextContent(`${variant}-${size}`);
        unmount();
      }
    }
  });

  it("Button в состоянии загрузки заблокирован и помечен aria-busy", () => {
    render(<Button isLoading>Сохраняем…</Button>);

    expect(screen.getByRole("button")).toBeDisabled();
    expect(screen.getByRole("button")).toHaveAttribute("aria-busy", "true");
  });

  it("Badge поддерживает все тона и точку", () => {
    const tones = ["neutral", "accent", "success", "warning", "danger"] as const;

    for (const tone of tones) {
      const { unmount } = render(
        <Badge tone={tone} dot>
          {tone}
        </Badge>,
      );
      expect(screen.getByText(tone)).toBeInTheDocument();
      unmount();
    }
  });
});
