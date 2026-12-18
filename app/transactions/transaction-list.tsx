"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { formatCents, formatIsoDate } from "@/lib/money";
import type { Transaction } from "@/lib/transactions/repository";

import { TransactionForm } from "./transaction-form";

function TransactionRow({ transaction }: { transaction: Transaction }) {
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleDelete() {
    if (!window.confirm(`Apagar "${transaction.description}"?`)) return;
    setError(null);
    try {
      const response = await fetch(`/api/transactions/${transaction.id}`, {
        method: "DELETE",
      });
      if (!response.ok && response.status !== 404) {
        setError("Não foi possível apagar a transação.");
        return;
      }
      router.refresh();
    } catch {
      setError("Falha de conexão. Tente novamente.");
    }
  }

  if (editing) {
    return (
      <li className="py-3">
        <TransactionForm transaction={transaction} onDone={() => setEditing(false)} />
      </li>
    );
  }

  const isIncome = transaction.amountCents > 0;

  return (
    <li className="flex flex-wrap items-center gap-3 py-3">
      <span className="w-24 text-sm text-zinc-500">{formatIsoDate(transaction.occurredAt)}</span>
      <span className="flex-1">{transaction.description}</span>
      <span className={isIncome ? "text-green-700" : "text-red-700"}>
        {formatCents(transaction.amountCents)}
      </span>
      <button type="button" onClick={() => setEditing(true)} className="text-sm underline">
        Editar
      </button>
      <button type="button" onClick={handleDelete} className="text-sm underline">
        Apagar
      </button>
      {error && (
        <p role="alert" className="w-full text-sm text-red-600">
          {error}
        </p>
      )}
    </li>
  );
}

export function TransactionList({ transactions }: { transactions: Transaction[] }) {
  if (transactions.length === 0) {
    return <p className="text-zinc-500">Nenhuma transação cadastrada ainda.</p>;
  }
  return (
    <ul className="divide-y">
      {transactions.map((transaction) => (
        <TransactionRow key={transaction.id} transaction={transaction} />
      ))}
    </ul>
  );
}
