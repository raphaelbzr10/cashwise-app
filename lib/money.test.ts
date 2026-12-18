import { describe, expect, it } from "vitest";

import { formatCents, formatIsoDate, parseReaisToCents } from "./money";

// Intl uses a non-breaking space between "R$" and the number.
const normalize = (text: string) => text.replace(/\s/g, " ");

describe("formatCents", () => {
  it("formats income and expense in reais", () => {
    expect(normalize(formatCents(1250))).toBe("R$ 12,50");
    expect(normalize(formatCents(-1990))).toBe("-R$ 19,90");
    expect(normalize(formatCents(123456))).toBe("R$ 1.234,56");
  });
});

describe("parseReaisToCents", () => {
  it.each([
    ["12,50", 1250],
    ["12.5", 1250],
    ["19,90", 1990],
    ["7", 700],
    ["0,05", 5],
    [" 3,2 ", 320],
  ])("parses %j as %i", (text, expected) => {
    expect(parseReaisToCents(text)).toBe(expected);
  });

  it.each(["", "abc", "-5", "1,234", "1,2,3", "12,", "99999999999999999"])(
    "rejects %j",
    (text) => {
      expect(parseReaisToCents(text)).toBeNull();
    },
  );
});

describe("formatIsoDate", () => {
  it("formats as dd/mm/yyyy", () => {
    expect(formatIsoDate("2026-12-18")).toBe("18/12/2026");
  });
});
