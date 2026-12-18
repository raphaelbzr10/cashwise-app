import { beforeEach, describe, expect, it, vi } from "vitest";

import { createTransaction, listTransactions } from "@/lib/transactions/repository";

import { GET, POST } from "./route";

// Handlers are tested without a database: the repository is replaced by mocks.
vi.mock("@/lib/transactions/repository");

const saved = {
  id: "123e4567-e89b-42d3-a456-426614174000",
  description: "Salário",
  amountCents: 500000,
  occurredAt: "2026-12-05",
  createdAt: "2026-12-18T12:00:00.000Z",
};

function jsonRequest(body: unknown): Request {
  return new Request("http://localhost/api/transactions", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
}

beforeEach(() => {
  vi.resetAllMocks();
  vi.spyOn(console, "error").mockImplementation(() => {});
});

describe("GET /api/transactions", () => {
  it("returns the list with 200", async () => {
    vi.mocked(listTransactions).mockResolvedValue([saved]);
    const response = await GET();
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ items: [saved] });
  });

  it("returns a generic 500 without leaking details", async () => {
    vi.mocked(listTransactions).mockRejectedValue(new Error("secret db detail"));
    const response = await GET();
    expect(response.status).toBe(500);
    const text = await response.text();
    expect(text).not.toContain("secret");
  });
});

describe("POST /api/transactions", () => {
  it("creates a transaction and returns 201", async () => {
    vi.mocked(createTransaction).mockResolvedValue(saved);
    const response = await POST(
      jsonRequest({ description: " Salário ", amountCents: 500000, occurredAt: "2026-12-05" }),
    );
    expect(response.status).toBe(201);
    expect(await response.json()).toEqual(saved);
    expect(createTransaction).toHaveBeenCalledWith({
      description: "Salário",
      amountCents: 500000,
      occurredAt: "2026-12-05",
    });
  });

  it("returns 400 for invalid JSON", async () => {
    const request = new Request("http://localhost/api/transactions", {
      method: "POST",
      body: "{not json",
    });
    const response = await POST(request);
    expect(response.status).toBe(400);
    expect(createTransaction).not.toHaveBeenCalled();
  });

  it("returns 400 with a Portuguese message for invalid input", async () => {
    const response = await POST(
      jsonRequest({ description: "x", amountCents: 0, occurredAt: "2026-12-05" }),
    );
    expect(response.status).toBe(400);
    const { error } = await response.json();
    expect(error).toContain("amountCents");
    expect(createTransaction).not.toHaveBeenCalled();
  });

  it("returns a generic 500 when the repository fails", async () => {
    vi.mocked(createTransaction).mockRejectedValue(new Error("connection refused"));
    const response = await POST(
      jsonRequest({ description: "x", amountCents: 100, occurredAt: "2026-12-05" }),
    );
    expect(response.status).toBe(500);
    expect(await response.text()).not.toContain("connection");
  });
});
