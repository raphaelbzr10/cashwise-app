import { beforeEach, describe, expect, it, vi } from "vitest";

import {
  deleteTransaction,
  updateTransaction,
} from "@/lib/transactions/repository";

import { DELETE, PATCH } from "./route";

vi.mock("@/lib/transactions/repository");

const id = "123e4567-e89b-42d3-a456-426614174000";
const context = (value: string) => ({ params: Promise.resolve({ id: value }) });

const saved = {
  id,
  description: "Mercado",
  amountCents: -2000,
  occurredAt: "2026-12-10",
  createdAt: "2026-12-18T12:00:00.000Z",
};

function patchRequest(body: unknown): Request {
  return new Request(`http://localhost/api/transactions/${id}`, {
    method: "PATCH",
    body: JSON.stringify(body),
  });
}

const deleteRequest = () =>
  new Request(`http://localhost/api/transactions/${id}`, { method: "DELETE" });

beforeEach(() => {
  vi.resetAllMocks();
  vi.spyOn(console, "error").mockImplementation(() => {});
});

describe("PATCH /api/transactions/[id]", () => {
  it("updates and returns 200", async () => {
    vi.mocked(updateTransaction).mockResolvedValue(saved);
    const response = await PATCH(patchRequest({ amountCents: -2000 }), context(id));
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual(saved);
    expect(updateTransaction).toHaveBeenCalledWith(id, { amountCents: -2000 });
  });

  it("returns 400 for an invalid id", async () => {
    const response = await PATCH(patchRequest({ amountCents: 1 }), context("abc"));
    expect(response.status).toBe(400);
    expect(updateTransaction).not.toHaveBeenCalled();
  });

  it("returns 400 for invalid JSON", async () => {
    const request = new Request("http://localhost/x", { method: "PATCH", body: "{" });
    const response = await PATCH(request, context(id));
    expect(response.status).toBe(400);
  });

  it("returns 400 for an empty patch", async () => {
    const response = await PATCH(patchRequest({}), context(id));
    expect(response.status).toBe(400);
  });

  it("returns 404 when the transaction does not exist", async () => {
    vi.mocked(updateTransaction).mockResolvedValue(null);
    const response = await PATCH(patchRequest({ amountCents: 1 }), context(id));
    expect(response.status).toBe(404);
  });

  it("returns a generic 500 when the repository fails", async () => {
    vi.mocked(updateTransaction).mockRejectedValue(new Error("boom detail"));
    const response = await PATCH(patchRequest({ amountCents: 1 }), context(id));
    expect(response.status).toBe(500);
    expect(await response.text()).not.toContain("boom");
  });
});

describe("DELETE /api/transactions/[id]", () => {
  it("deletes and returns 204", async () => {
    vi.mocked(deleteTransaction).mockResolvedValue(true);
    const response = await DELETE(deleteRequest(), context(id));
    expect(response.status).toBe(204);
    expect(deleteTransaction).toHaveBeenCalledWith(id);
  });

  it("returns 400 for an invalid id", async () => {
    const response = await DELETE(deleteRequest(), context("abc"));
    expect(response.status).toBe(400);
    expect(deleteTransaction).not.toHaveBeenCalled();
  });

  it("returns 404 when the transaction does not exist", async () => {
    vi.mocked(deleteTransaction).mockResolvedValue(false);
    const response = await DELETE(deleteRequest(), context(id));
    expect(response.status).toBe(404);
  });

  it("returns a generic 500 when the repository fails", async () => {
    vi.mocked(deleteTransaction).mockRejectedValue(new Error("boom detail"));
    const response = await DELETE(deleteRequest(), context(id));
    expect(response.status).toBe(500);
  });
});
