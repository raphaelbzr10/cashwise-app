import { Suspense } from "react";
import { connection } from "next/server";

import { listTransactions } from "@/lib/transactions/repository";

import { TransactionForm } from "./transaction-form";
import { TransactionList } from "./transaction-list";

// With Cache Components, the shell is prerendered and this part streams in at
// request time. connection() opts it out of prerendering because it reads the DB.
async function TransactionsData() {
  await connection();
  const transactions = await listTransactions();
  return <TransactionList transactions={transactions} />;
}

export default function TransactionsPage() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-8 p-8">
      <h1 className="text-2xl font-semibold">Transações</h1>
      <section aria-label="Nova transação">
        <TransactionForm />
      </section>
      <section aria-label="Lista de transações">
        <Suspense fallback={<p className="text-zinc-500">Carregando...</p>}>
          <TransactionsData />
        </Suspense>
      </section>
    </main>
  );
}
