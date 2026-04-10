"use client";

import { useAuth } from "@/lib/auth-context";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Wallet, ArrowRight, MessageSquare, BarChart3, Shield } from "lucide-react";
import Link from "next/link";
import { ThemeToggle } from "@/components/theme-toggle";

export default function Home() {
  const { user, loading, configured } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && user) {
      router.push("/dashboard");
    }
  }, [user, loading, router]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-cyan-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      {/* Header */}
      <div className="absolute top-4 right-4">
        <ThemeToggle />
      </div>

      {/* Hero Section */}
      <div className="text-center py-20 relative px-4">
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 mb-6">
          <div className="rounded-full bg-gradient-to-r from-blue-600 to-blue-400 p-4">
            <Wallet className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold bg-gradient-to-r from-blue-600 via-blue-500 to-blue-400 bg-clip-text text-transparent">
            Asisten AI Keuangan
          </h1>
        </div>
        <p className="text-xl sm:text-2xl text-muted-foreground max-w-3xl mx-auto px-4 mb-8">
          Kelola keuangan Anda dengan chat bertenaga AI. Lacak transaksi, analisis pengeluaran, dan dapatkan insight cerdas.
        </p>

        {!configured && (
          <div className="max-w-2xl mx-auto mb-8 p-6 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg text-left">
            <h3 className="font-bold text-lg mb-2 text-yellow-800 dark:text-yellow-200">⚠️ Pengaturan Diperlukan</h3>
            <p className="text-sm text-yellow-700 dark:text-yellow-300 mb-3">
              Kredensial Supabase belum dikonfigurasi. Perbarui <code className="bg-yellow-100 dark:bg-yellow-800 px-1 rounded">.env.local</code> dengan kredensial Anda.
            </p>
            <ol className="list-decimal list-inside text-sm space-y-1 text-yellow-700 dark:text-yellow-300">
              <li>Buka <a href="https://supabase.com/dashboard" target="_blank" className="underline">supabase.com/dashboard</a></li>
              <li>Buat proyek → Settings → API</li>
              <li>Salin Project URL dan anon public key ke <code className="bg-yellow-100 dark:bg-yellow-800 px-1 rounded">.env.local</code></li>
              <li>Jalankan SQL dari <code className="bg-yellow-100 dark:bg-yellow-800 px-1 rounded">supabase-schema.sql</code></li>
              <li>Mulai ulang dev server</li>
            </ol>
          </div>
        )}

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link href="/auth/signup">
            <Button size="lg" className="text-lg px-8" disabled={!configured}>
              Mulai
              <ArrowRight className="ml-2 w-5 h-5" />
            </Button>
          </Link>
          <Link href="/auth/signin">
            <Button size="lg" variant="outline" className="text-lg px-8" disabled={!configured}>
              Masuk
            </Button>
          </Link>
        </div>
      </div>

      {/* Features */}
      <main className="container mx-auto px-4 pb-20 max-w-5xl">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="text-center p-6 rounded-lg bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/10 dark:to-indigo-900/10">
            <div className="flex justify-center mb-4">
              <MessageSquare className="w-12 h-12 text-blue-500" />
            </div>
            <h3 className="font-bold text-xl mb-2">Chat AI</h3>
            <p className="text-muted-foreground">
              Cukup chat transaksi Anda seperti &quot;beli kopi 20k&quot; dan biarkan AI menangani sisanya
            </p>
          </div>

          <div className="text-center p-6 rounded-lg bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/10 dark:to-emerald-900/10">
            <div className="flex justify-center mb-4">
              <BarChart3 className="w-12 h-12 text-green-500" />
            </div>
            <h3 className="font-bold text-xl mb-2">Dashboard Cerdas</h3>
            <p className="text-muted-foreground">
              Insight real-time tentang pemasukan, pengeluaran, dan tren keuangan Anda
            </p>
          </div>

          <div className="text-center p-6 rounded-lg bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-900/10 dark:to-pink-900/10">
            <div className="flex justify-center mb-4">
              <Shield className="w-12 h-12 text-purple-500" />
            </div>
            <h3 className="font-bold text-xl mb-2">Aman & Privat</h3>
            <p className="text-muted-foreground">
              Data Anda dilindungi dengan keamanan tingkat baris dan autentikasi
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
