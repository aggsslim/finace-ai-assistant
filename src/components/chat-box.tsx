"use client";

import { useState } from "react";
import { useAuth } from "@/lib/auth-context";
import { supabase } from "@/lib/supabase";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { AlertCircle, Bot, User, Loader2, Send } from "lucide-react";
import { ParsedTransaction } from "@/lib/types";
import { toast } from "sonner";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
}

// Fallback transaction parser (used when Edge Function is unavailable)
function parseTransactionFallback(message: string): { transaction: ParsedTransaction | null; response: string } {
  const lowerMessage = message.toLowerCase();
  
  // Income keywords
  const incomeKeywords = ['masuk', 'dapat', 'terima', 'gaji', 'bonus', 'deposit', 'transfer masuk', 'income', 'pemasukan'];
  const isIncome = incomeKeywords.some(keyword => lowerMessage.includes(keyword));
  
  // Extract amount (patterns: 20k, 50rb, 500, 5jt, 1juta, 100000)
  const amountPattern = /(\d+(?:\.\d+)?)\s*(k|rb|jt|juta|ribu|ribuan)?/i;
  const amountMatch = lowerMessage.match(amountPattern);
  
  if (!amountMatch) {
    return {
      transaction: null,
      response: "Maaf, saya tidak bisa memahami jumlah uang. Coba format seperti: 'beli kopi 20k' atau 'gaji masuk 5jt'"
    };
  }
  
  let amount = parseFloat(amountMatch[1]);
  const unit = amountMatch[2]?.toLowerCase();
  
  // Convert to Rupiah
  if (unit === 'k' || unit === 'rb' || unit === 'ribu' || unit === 'ribuan') {
    amount *= 1000;
  } else if (unit === 'jt' || unit === 'juta') {
    amount *= 1000000;
  }
  
  // Determine category
  let category = 'other';
  const description = message;
  
  const categoryMap: Record<string, string> = {
    'makan': 'food', 'minum': 'food', 'kopi': 'food', 'makanan': 'food', 'lunch': 'food', 'dinner': 'food', 'breakfast': 'food', 'makan siang': 'food', 'makan malam': 'food', 'sarapan': 'food', 'minuman': 'food',
    'transport': 'transportation', 'ojek': 'transportation', 'gojek': 'transportation', 'grab': 'transportation', 'bensin': 'transportation', 'parkir': 'transportation', 'tol': 'transportation',
    'listrik': 'utilities', 'air': 'utilities', 'internet': 'utilities', 'wifi': 'utilities', 'pulsa': 'utilities', 'token': 'utilities',
    'belanja': 'shopping', 'baju': 'shopping', 'barang': 'shopping', 'online shop': 'shopping',
    'obat': 'health', 'dokter': 'health', 'rs': 'health', 'rumah sakit': 'health',
    'sekolah': 'education', 'kuliah': 'education', 'kursus': 'education', 'buku': 'education',
    'tabung': 'savings', 'investasi': 'savings', 'deposito': 'savings',
    'gaji': 'salary', 'bonus': 'freelance', 'hadiah': 'gift', 'freelance': 'freelance',
  };
  
  for (const [keyword, cat] of Object.entries(categoryMap)) {
    if (lowerMessage.includes(keyword)) {
      category = cat;
      break;
    }
  }
  
  const type = isIncome ? 'income' : 'expense';
  
  const transaction: ParsedTransaction = {
    type,
    amount: Math.round(amount),
    category,
    description: message,
    date: new Date().toISOString().split('T')[0],
  };
  
  const typeText = type === 'income' ? 'Pemasukan' : 'Pengeluaran';
  const response = `✅ ${typeText} tercatat!\n\n📝 ${description}\n💰 Rp ${amount.toLocaleString("id-ID")}\n📂 ${category}\n📅 ${new Date().toLocaleDateString("id-ID")}`;
  
  return { transaction, response };
}

export function ChatBox() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { user } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || !user || !supabase || loading) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: "user",
      content: input.trim(),
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setLoading(true);
    setError(null);

    try {
      // Try to call Supabase Edge Function for AI processing
      const { data, error: fnError } = await supabase.functions.invoke("chat", {
        body: { message: userMessage.content, userId: user.id },
      });

      if (fnError || !data) {
        throw new Error("Edge Function not available");
      }

      const assistantMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: data.response || "Transaction recorded successfully!",
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, assistantMessage]);

      // If transaction was parsed, show confirmation
      if (data.transaction) {
        const tx = data.transaction as ParsedTransaction;
        toast.success(`Transaksi tercatat: ${tx.type === "income" ? "+" : "-"}Rp ${tx.amount.toLocaleString("id-ID")} untuk ${tx.description}`);
      }
    } catch {
      // Fallback to local parsing when Edge Function is unavailable
      const { transaction, response } = parseTransactionFallback(userMessage.content);

      // Insert transaction into database
      if (transaction) {
        const { error: insertError } = await supabase.from("transactions").insert({
          user_id: user.id,
          amount: transaction.amount,
          type: transaction.type,
          category: transaction.category,
          description: transaction.description,
          transaction_date: transaction.date,
        });

        if (!insertError) {
          const assistantMessage: ChatMessage = {
            id: (Date.now() + 1).toString(),
            role: "assistant",
            content: response,
            timestamp: new Date(),
          };
          setMessages((prev) => [...prev, assistantMessage]);
          toast.success(`Transaksi tercatat: ${transaction.type === "income" ? "+" : "-"}Rp ${transaction.amount.toLocaleString("id-ID")}`);
        } else {
          console.error("Insert error:", insertError);
          setError("Gagal menyimpan transaksi");
        }
      } else {
        // Couldn't parse transaction
        const assistantMessage: ChatMessage = {
          id: (Date.now() + 1).toString(),
          role: "assistant",
          content: response,
          timestamp: new Date(),
        };
        setMessages((prev) => [...prev, assistantMessage]);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col w-full max-w-4xl mx-auto">
      {error && (
        <Card className="p-4 border-red-200 bg-red-50 dark:bg-red-900/20 mb-4">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-600" />
            <span className="text-red-700 dark:text-red-300 text-sm">{error}</span>
          </div>
        </Card>
      )}

      <div className="space-y-4 mb-4 min-h-[500px] max-h-[600px] overflow-y-auto rounded-lg">
        {messages.length === 0 ? (
          <Card className="p-8 text-center border-dashed">
            <Bot className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
            <h3 className="font-medium text-xl mb-2">Mulai Chat dengan AI</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Ketik transaksi Anda secara alami. Contoh:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm">
              <Card className="p-3 bg-blue-50 dark:bg-blue-900/20">
                <p className="text-muted-foreground">&quot;beli kopi 20k&quot;</p>
              </Card>
              <Card className="p-3 bg-green-50 dark:bg-green-900/20">
                <p className="text-muted-foreground">&quot;gaji masuk 5 juta&quot;</p>
              </Card>
              <Card className="p-3 bg-purple-50 dark:bg-purple-900/20">
                <p className="text-muted-foreground">&quot;bayar listrik 150rb&quot;</p>
              </Card>
              <Card className="p-3 bg-yellow-50 dark:bg-yellow-900/20">
                <p className="text-muted-foreground">&quot;transfer tabungan 500rb&quot;</p>
              </Card>
            </div>
          </Card>
        ) : (
          messages.map((msg) => (
            <Card key={msg.id} className="p-4">
              <div className="flex items-center gap-2 mb-2">
                {msg.role === "user" ? (
                  <User className="w-4 h-4 text-blue-600" />
                ) : (
                  <Bot className="w-4 h-4 text-green-600" />
                )}
                <span className="font-semibold text-sm">
                  {msg.role === "user" ? "Anda" : "Asisten AI"}
                </span>
                <span className="text-xs text-muted-foreground ml-auto">
                  {msg.timestamp.toLocaleTimeString()}
                </span>
              </div>
              <div className="whitespace-pre-wrap text-sm leading-relaxed pl-6">
                {msg.content}
              </div>
            </Card>
          ))
        )}

        {loading && (
          <Card className="p-4">
            <div className="flex items-center gap-2 mb-2">
              <Bot className="w-4 h-4 text-green-600" />
              <span className="font-semibold text-sm">Asisten AI</span>
            </div>
            <div className="pl-6 flex items-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin" />
              <span className="text-sm text-muted-foreground">Memproses...</span>
            </div>
          </Card>
        )}
      </div>

      <form onSubmit={handleSubmit} className="flex gap-2">
        <Input
          value={input}
          placeholder="Ketik transaksi Anda..."
          onChange={(e) => setInput(e.target.value)}
          className="flex-1"
          disabled={loading}
        />
        <Button type="submit" disabled={loading || !input.trim()}>
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
        </Button>
      </form>
    </div>
  );
}
