"use client";

import AppLayout from "@/components/app-layout";
import { AssetsList } from "@/components/assets-list";

export default function AssetsPage() {
  return (
    <AppLayout>
      <div className="p-6">
        <h1 className="text-3xl font-bold mb-6">💰 Aset</h1>
        <AssetsList />
      </div>
    </AppLayout>
  );
}
