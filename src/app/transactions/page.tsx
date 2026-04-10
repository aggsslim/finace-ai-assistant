"use client";

import AppLayout from "@/components/app-layout";
import { TransactionsList } from "@/components/transactions-list";

export default function TransactionsPage() {
  return (
    <AppLayout>
      <div className="p-6">
        <h1 className="text-3xl font-bold mb-6">📋 Transaksi</h1>
        <TransactionsList />
      </div>
    </AppLayout>
  );
}
