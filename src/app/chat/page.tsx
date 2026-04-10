"use client";

import AppLayout from "@/components/app-layout";
import { ChatBox } from "@/components/chat-box";

export default function ChatPage() {
  return (
    <AppLayout>
      <div className="p-6">
        <h1 className="text-3xl font-bold mb-6">💬 Chat AI Keuangan</h1>
        <ChatBox />
      </div>
    </AppLayout>
  );
}
