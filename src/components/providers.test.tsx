import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { StoreProvider, useStore } from "@/stores/store-provider";
import { RootStore } from "@/stores/root-store";
import { Providers } from "./providers";

vi.mock("next/link", () => ({
  default: ({ href, children }: { href: string; children: React.ReactNode }) => (
    <a href={href}>{children}</a>
  ),
}));

vi.mock("next/navigation", () => ({
  usePathname: () => "/",
}));

function Probe() {
  const store = useStore();
  return <span>фильтров: {store.taskFilter.activeFilterCount}</span>;
}

describe("Providers", () => {
  it("оборачивает детей в StoreProvider и QueryClientProvider", () => {
    render(
      <Providers>
        <Probe />
      </Providers>,
    );

    expect(screen.getByText("фильтров: 0")).toBeInTheDocument();
  });

  it("StoreProvider принимает свой экземпляр стора", () => {
    const store = new RootStore();
    store.taskFilter.setStatus("done");

    render(
      <StoreProvider store={store}>
        <Probe />
      </StoreProvider>,
    );

    expect(screen.getByText("фильтров: 1")).toBeInTheDocument();
  });

  it("useStore вне провайдера бросает понятную ошибку", () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => undefined);

    expect(() => render(<Probe />)).toThrow(/StoreProvider/);

    spy.mockRestore();
  });
});
