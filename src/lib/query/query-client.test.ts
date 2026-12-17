import { describe, expect, it } from "vitest";
import { createQueryClient } from "./query-client";

describe("createQueryClient", () => {
  it("держит общие настройки стенда", () => {
    const options = createQueryClient().getDefaultOptions().queries;

    expect(options?.staleTime).toBe(30_000);
    expect(options?.gcTime).toBe(5 * 60_000);
    expect(options?.retry).toBe(1);
    expect(options?.refetchOnWindowFocus).toBe(false);
  });
});
