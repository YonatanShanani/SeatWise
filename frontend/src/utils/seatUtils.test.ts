import { describe, expect, it } from "vitest";
import { COLS, MAX_SEATS, ROWS, colToType, seatPrice } from "./seatUtils";

describe("colToType", () => {
  it("returns window for A and F", () => {
    expect(colToType("A")).toBe("window");
    expect(colToType("F")).toBe("window");
  });

  it("returns aisle for C and D", () => {
    expect(colToType("C")).toBe("aisle");
    expect(colToType("D")).toBe("aisle");
  });

  it("returns middle for B and E", () => {
    expect(colToType("B")).toBe("middle");
    expect(colToType("E")).toBe("middle");
  });
});

describe("seatPrice", () => {
  it("returns 200 for window seats", () => {
    expect(seatPrice("1A")).toBe(200);
    expect(seatPrice("10F")).toBe(200);
  });

  it("returns 100 for aisle seats", () => {
    expect(seatPrice("5C")).toBe(100);
    expect(seatPrice("3D")).toBe(100);
  });

  it("returns 150 for middle seats", () => {
    expect(seatPrice("7B")).toBe(150);
    expect(seatPrice("2E")).toBe(150);
  });
});

describe("constants", () => {
  it("has 10 rows", () => {
    expect(ROWS).toHaveLength(10);
    expect(ROWS[0]).toBe(1);
    expect(ROWS[9]).toBe(10);
  });

  it("has 6 columns", () => {
    expect(COLS).toHaveLength(6);
  });

  it("MAX_SEATS is 9", () => {
    expect(MAX_SEATS).toBe(9);
  });
});
