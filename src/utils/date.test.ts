import { describe, expect, it } from "vitest";
import { formatDate } from "./date";

describe("formatDate", () => {
  it("formats in the site timezone", () => {
    expect(formatDate(new Date("2026-11-12T00:00:00Z"))).toBe("2026.11.12");
  });

  it("keeps the Shanghai date across the UTC boundary", () => {
    expect(formatDate(new Date("2026-11-11T16:30:00Z"))).toBe("2026.11.12");
  });
});
