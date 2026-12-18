import { desc, eq } from "drizzle-orm";

import { getDb } from "@/db/client";
import { transactions } from "@/db/schema";

import type { TransactionInput, TransactionPatch } from "./validation";

export type Transaction = {
  id: string;
  description: string;
  amountCents: number;
  occurredAt: string;
  createdAt: string;
};

type TransactionRow = typeof transactions.$inferSelect;

// Build the object field by field so nothing unexpected leaks out.
function toTransaction(row: TransactionRow): Transaction {
  return {
    id: row.id,
    description: row.description,
    amountCents: row.amountCents,
    occurredAt: row.occurredAt,
    createdAt: row.createdAt.toISOString(),
  };
}

export async function listTransactions(): Promise<Transaction[]> {
  const rows = await getDb()
    .select()
    .from(transactions)
    .orderBy(desc(transactions.occurredAt), desc(transactions.createdAt));
  return rows.map(toTransaction);
}

export async function createTransaction(
  input: TransactionInput,
): Promise<Transaction> {
  const [row] = await getDb()
    .insert(transactions)
    .values({
      description: input.description,
      amountCents: input.amountCents,
      occurredAt: input.occurredAt,
    })
    .returning();
  return toTransaction(row);
}

// Returns null when no transaction has this id.
export async function updateTransaction(
  id: string,
  patch: TransactionPatch,
): Promise<Transaction | null> {
  const [row] = await getDb()
    .update(transactions)
    .set(patch)
    .where(eq(transactions.id, id))
    .returning();
  return row ? toTransaction(row) : null;
}

// Returns false when no transaction has this id.
export async function deleteTransaction(id: string): Promise<boolean> {
  const rows = await getDb()
    .delete(transactions)
    .where(eq(transactions.id, id))
    .returning({ id: transactions.id });
  return rows.length > 0;
}
