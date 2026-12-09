import { describe, expect, it } from "vitest";
import { extractDigits, formatDigitsWithDots, formatIsoDate, formatRupiah } from "@/lib/format";

describe("formatRupiah", () => {
  it("formats integer amounts as IDR currency", () => {
    const formatted = formatRupiah(1450000).replace(/\u00a0/g, " ");
    expect(formatted).toBe("Rp 1.450.000");
  });

  it("formats zero rupiah", () => {
    const formatted = formatRupiah(0).replace(/\u00a0/g, " ");
    expect(formatted).toBe("Rp 0");
  });
});

describe("formatDigitsWithDots", () => {
  it("formats numeric strings with Indonesian thousand separators", () => {
    expect(extractDigits("Rp 1.450.000")).toBe("1450000");
    expect(formatDigitsWithDots("1450000")).toBe("1.450.000");
    expect(formatDigitsWithDots("0025000")).toBe("25.000");
    expect(formatDigitsWithDots("abc")).toBe("");
  });
});

describe("formatIsoDate", () => {
  it("formats valid ISO dates and returns raw string for invalid input", () => {
    const valid = formatIsoDate("2026-12-09T08:30:00+00:00");
    expect(valid.length).toBeGreaterThan(0);
    expect(formatIsoDate("invalid-date")).toBe("invalid-date");
  });
});
