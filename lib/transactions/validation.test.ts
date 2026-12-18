import { describe, expect, it } from "vitest";

import {
  isValidId,
  validateCreateInput,
  validateUpdateInput,
} from "./validation";

const validBody = {
  description: "  Mercado  ",
  amountCents: -1250,
  occurredAt: "2026-12-18",
};

describe("validateCreateInput", () => {
  it("accepts a valid body and trims the description", () => {
    expect(validateCreateInput(validBody)).toEqual({
      ok: true,
      value: {
        description: "Mercado",
        amountCents: -1250,
        occurredAt: "2026-12-18",
      },
    });
  });

  it("ignores unknown fields", () => {
    const result = validateCreateInput({ ...validBody, extra: "x" });
    expect(result).toMatchObject({ ok: true });
    if (result.ok) expect(result.value).not.toHaveProperty("extra");
  });

  it.each([null, [], "text", 42])("rejects a non-object body (%j)", (body) => {
    expect(validateCreateInput(body)).toMatchObject({ ok: false });
  });

  it.each([undefined, 1, "   "])("rejects description %j", (description) => {
    expect(validateCreateInput({ ...validBody, description })).toMatchObject({
      ok: false,
    });
  });

  it("rejects a description that is too long", () => {
    const description = "a".repeat(201);
    expect(validateCreateInput({ ...validBody, description })).toMatchObject({
      ok: false,
    });
  });

  it.each([0, 12.5, "100", NaN, Infinity, Number.MAX_SAFE_INTEGER + 1, undefined])(
    "rejects amountCents %j",
    (amountCents) => {
      expect(validateCreateInput({ ...validBody, amountCents })).toMatchObject({
        ok: false,
      });
    },
  );

  it.each(["2026-02-31", "18/12/2026", "2026-12-18T10:00:00Z", 20261218, undefined])(
    "rejects occurredAt %j",
    (occurredAt) => {
      expect(validateCreateInput({ ...validBody, occurredAt })).toMatchObject({
        ok: false,
      });
    },
  );

  it("accepts a leap day", () => {
    expect(
      validateCreateInput({ ...validBody, occurredAt: "2028-02-29" }),
    ).toMatchObject({ ok: true });
  });
});

describe("validateUpdateInput", () => {
  it("accepts a partial body", () => {
    expect(validateUpdateInput({ amountCents: 500 })).toEqual({
      ok: true,
      value: { amountCents: 500 },
    });
  });

  it("rejects an empty object", () => {
    expect(validateUpdateInput({})).toMatchObject({ ok: false });
  });

  it("rejects an invalid field even when others are valid", () => {
    expect(
      validateUpdateInput({ description: "ok", amountCents: 0 }),
    ).toMatchObject({ ok: false });
  });
});

describe("isValidId", () => {
  it("accepts a UUID", () => {
    expect(isValidId("123e4567-e89b-42d3-a456-426614174000")).toBe(true);
  });

  it.each(["abc", "", "123", undefined])("rejects %j", (id) => {
    expect(isValidId(id)).toBe(false);
  });
});
