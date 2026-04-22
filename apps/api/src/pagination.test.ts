import { describe, expect, it } from "vitest";

function offsetFromPage(page: number, pageSize: number): number {
  return (page - 1) * pageSize;
}

describe("paginación", () => {
  it("calcula offset", () => {
    expect(offsetFromPage(1, 20)).toBe(0);
    expect(offsetFromPage(3, 20)).toBe(40);
  });
});
