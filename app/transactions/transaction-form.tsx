"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import { parseReaisToCents } from "@/lib/money";
import type { Transaction } from "@/lib/transactions/repository";

type TransactionFormProps = {
  // When present, the form edits this transaction instead of creating one.
  transaction?: Transaction;
  onDone?: () => void;
};

export function TransactionForm({ transaction, onDone }: TransactionFormProps) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const isEditing = transaction !== undefined;
  const initialAmount = transaction
    ? (Math.abs(transaction.amountCents) / 100).toFixed(2).replace(".", ",")
    : "";
  const initialKind = transaction && transaction.amountCents > 0 ? "income" : "expense";

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const form = event.currentTarget;
    const data = new FormData(form);
    const description = String(data.get("description") ?? "");
    const occurredAt = String(data.get("occurredAt") ?? "");
    const kind = String(data.get("kind"));

    const cents = parseReaisToCents(String(data.get("amount") ?? ""));
    if (cents === null || cents === 0) {
      setError("Informe um valor válido maior que zero, como 12,50.");
      return;
    }
    // The API stores income as positive and expense as negative cents.
    const amountCents = kind === "income" ? cents : -cents;

    setSubmitting(true);
    try {
      const response = await fetch(
        isEditing ? `/api/transactions/${transaction.id}` : "/api/transactions",
        {
          method: isEditing ? "PATCH" : "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ description, amountCents, occurredAt }),
        },
      );
      if (!response.ok) {
        const body: unknown = await response.json().catch(() => null);
        const message =
          typeof body === "object" && body !== null && "error" in body
            ? String((body as { error: unknown }).error)
            : "Não foi possível salvar a transação.";
        setError(message);
        return;
      }
      if (!isEditing) form.reset();
      onDone?.();
      // Re-runs the Server Component so the list shows fresh data.
      router.refresh();
    } catch {
      setError("Falha de conexão. Tente novamente.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end">
      <label className="flex flex-col text-sm">
        Descrição
        <input
          name="description"
          required
          maxLength={200}
          defaultValue={transaction?.description}
          className="rounded border px-2 py-1"
        />
      </label>
      <label className="flex flex-col text-sm">
        Tipo
        <select name="kind" defaultValue={initialKind} className="rounded border px-2 py-1">
          <option value="expense">Despesa</option>
          <option value="income">Receita</option>
        </select>
      </label>
      <label className="flex flex-col text-sm">
        Valor (R$)
        <input
          name="amount"
          required
          inputMode="decimal"
          placeholder="12,50"
          defaultValue={initialAmount}
          className="rounded border px-2 py-1"
        />
      </label>
      <label className="flex flex-col text-sm">
        Data
        <input
          name="occurredAt"
          type="date"
          required
          defaultValue={transaction?.occurredAt}
          className="rounded border px-2 py-1"
        />
      </label>
      <button
        type="submit"
        disabled={submitting}
        className="rounded bg-black px-3 py-1 text-white disabled:opacity-50 dark:bg-white dark:text-black"
      >
        {isEditing ? "Salvar" : "Adicionar"}
      </button>
      {isEditing && (
        <button type="button" onClick={onDone} className="rounded border px-3 py-1">
          Cancelar
        </button>
      )}
      {error && (
        <p role="alert" className="w-full text-sm text-red-600">
          {error}
        </p>
      )}
    </form>
  );
}
