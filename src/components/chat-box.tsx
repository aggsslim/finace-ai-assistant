"use client";

import { useState, useEffect, useRef } from "react";
import { useAuth } from "@/lib/auth-context";
import { supabase } from "@/lib/supabase";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { AlertCircle, Bot, User, Loader2, Send, Sparkles } from "lucide-react";
import { ParsedTransaction } from "@/lib/types";
import { toast } from "sonner";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
}

interface UserFinanceData {
  balance: number;
  totalIncome: number;
  totalExpense: number;
  transactionCount: number;
  topCategory: string;
  monthlyIncome: number;
  monthlyExpense: number;
}

interface TransactionRow {
  id: string;
  type: string;
  amount: number;
  category: string | null;
  description: string | null;
  transaction_date: string;
}

// Smart AI Response Generator
function generateAIResponse(message: string, financeData?: UserFinanceData, _recentTransactions?: TransactionRow[]): string {
  const lowerMessage = message.toLowerCase().trim();
  const fmt = (num: number) => num.toLocaleString("id-ID");
  const hasData = financeData !== undefined;

  // ============ BALANCE & MONEY QUERIES ============
  if (lowerMessage.match(/sisa|saldo|balance|uangku|uang saya|keuangan|dompet/)) {
    if (!hasData) return "⏳ Data keuangan belum tersedia. Coba tambahkan transaksi dulu ya!";
    return `💰 **Ringkasan Keuanganmu:**\n\n` +
      `📊 Saldo: **Rp ${fmt(financeData.balance)}**\n` +
      `📈 Pemasukan: Rp ${fmt(financeData.totalIncome)}\n` +
      `📉 Pengeluaran: Rp ${fmt(financeData.totalExpense)}\n` +
      `📝 Total Transaksi: ${financeData.transactionCount}\n\n` +
      (financeData.balance > 0 ? `✅ Kondisi keuanganmu positif! Terus pertahankan! 💪` : `⚠️ Pengeluaran lebih besar dari pemasukan. Yuk hemat lebih! 💡`);
  }

  // ============ MONTHLY/BUDGET QUERIES ============
  if (lowerMessage.match(/bulan|budget|anggaran|pengeluaran|spending/)) {
    if (!hasData) return "📊 Data bulan ini belum tersedia. Mulai catat transaksimu!";
    return `📅 **Pengeluaran Bulan Ini:**\n\n` +
      `💸 Pemasukan: Rp ${fmt(financeData.monthlyIncome)}\n` +
      `🛒 Pengeluaran: Rp ${fmt(financeData.monthlyExpense)}\n` +
      `💰 Sisa: Rp ${fmt(financeData.monthlyIncome - financeData.monthlyExpense)}\n\n` +
      (financeData.monthlyExpense > financeData.monthlyIncome * 0.8 ? `⚠️ Pengeluaranmu sudah 80% dari pemasukan. Lebih hemat lagi ya!` : `✅ Pengeluaran masih dalam batas aman. Good job! 👍`);
  }

  // ============ TOP CATEGORY / ANALYSIS ============
  if (lowerMessage.match(/paling|banyak|top|kategori|boros|hemat|analisis/)) {
    if (!hasData || !financeData.topCategory) return "📊 Belum cukup data untuk analisis. Tambah transaksi dulu!";
    return `📊 **Analisis Pengeluaranmu:**\n\n` +
      `🏆 Kategori terbanyak: **${financeData.topCategory}**\n\n` +
      `💡 **Tips:**\n` +
      `• Coba kurangi pengeluaran untuk ${financeData.topCategory}\n` +
      `• Sisihkan minimal 20% pemasukan untuk tabungan\n` +
      `• Catat semua pengeluaran agar lebih sadar finansial\n\n` +
      `Mau aku bantu catat pengeluaran berikutnya? 😊`;
  }

  // ============ GREETINGS ============
  const greetings = ['hai', 'halo', 'hello', 'hi', 'hey', 'pagi', 'siang', 'sore', 'malam', 'assalamualaikum', 'selamat'];
  if (greetings.some(g => lowerMessage.startsWith(g) || lowerMessage.includes(g))) {
    const time = new Date().getHours();
    const timeGreeting = time < 12 ? "Selamat pagi" : time < 15 ? "Selamat siang" : time < 18 ? "Selamat sore" : "Selamat malam";
    return `${timeGreeting}! 👋☀️\n\n` +
      `Aku asisten AI keuanganmu. Aku bisa:\n\n` +
      `📝 **Catat transaksi** - "beli nasi goreng 25k"\n` +
      `💰 **Cek saldo** - "sisa uangku berapa?"\n` +
      `📊 **Analisis** - "kategori apa paling banyak?"\n` +
      `📅 **Budget bulanan** - "pengeluaran bulan ini"\n` +
      `💡 **Tips** - "tips hemat"\n` +
      `💬 **Ngobrol santai** - tanya apa saja!\n\n` +
      `Ada yang bisa aku bantu? 😊`;
  }

  // ============ FOOD RECOMMENDATIONS ============
  if (lowerMessage.match(/makan|lapar|rekomendasi|jajan|kuliner|minum/)) {
    const foods = [
      { name: "Nasi Goreng", price: "15-25k", emoji: "🍛" },
      { name: "Mie Ayam", price: "10-15k", emoji: "🍜" },
      { name: "Sate", price: "20-30k", emoji: "🍢" },
      { name: "Gado-gado", price: "12-18k", emoji: "🥗" },
      { name: "Bakso", price: "15-20k", emoji: "🍲" },
      { name: "Es Teh Manis", price: "5-8k", emoji: "🧊" },
      { name: "Kopi Susu", price: "15-25k", emoji: "☕" },
    ];
    const shuffled = foods.sort(() => 0.5 - Math.random()).slice(0, 4);
    const foodList = shuffled.map(f => `${f.emoji} ${f.name} - Rp ${f.price}`).join("\n");
    return `🍽️ **Rekomendasi Hemat Hari Ini:**\n\n${foodList}\n\n` +
      `💡 Tips: Masak sendiri bisa lebih hemat 50%!\n\n` +
      `Mau catat makanan yang baru dibeli? Ketik: "makan [nama] [harga]" 😊`;
  }

  // ============ FINANCIAL TIPS ============
  if (lowerMessage.match(/tips|saran|nasehat|cara|cara hemat|hemat|investasi|tabung/)) {
    const tips = [
      { title: "💰 Aturan 50/30/20", content: "• 50% untuk kebutuhan (makan, transport)\n• 30% untuk keinginan (hiburan, belanja)\n• 20% untuk tabungan & investasi" },
      { title: "🎯 Target Tabungan", content: "• Dana darurat: 3-6x pengeluaran bulanan\n• Mulai dari 10% pemasukan\n• Naikkan perlahan tiap bulan" },
      { title: "📊 Tracking Pengeluaran", content: "• Catat SEMUA pengeluaran\n• Review setiap minggu\n• Identifikasi yang bisa dikurangi" },
      { title: "🚫 Hindari Impulse Buying", content: "• Tunggu 24 jam sebelum beli barang >100k\n• Tanya: 'Apakah ini kebutuhan atau keinginan?'\n• Bandingkan harga dulu" },
    ];
    const tip = tips[Math.floor(Math.random() * tips.length)];
    return `💡 **${tip.title}**\n\n${tip.content}\n\nMau tips lainnya? Atau langsung catat pengeluaranmu? 😊`;
  }

  // ============ WHO ARE YOU ============
  if (lowerMessage.match(/siapa|kamu|bot|siapa kamu|kamu siapa|bisa apa/)) {
    return `🤖 **Aku Asisten AI Keuangan!**\n\n` +
      `Fitur yang aku miliki:\n\n` +
      `📝 **Pencatatan Otomatis**\n   Ketik: "beli kopi 20k" → Langsung tercatat!\n\n` +
      `💰 **Cek Saldo Real-time**\n   Tanya: "sisa uangku berapa?"\n\n` +
      `📊 **Analisis Pengeluaran**\n   Tanya: "kategori apa paling boros?"\n\n` +
      `📅 **Budget Bulanan**\n   Tanya: "pengeluaran bulan ini"\n\n` +
      `💡 **Tips Keuangan**\n   Tanya: "tips hemat" atau "cara investasi"\n\n` +
      `💬 **Ngobrol Santai**\n   Tanya apa saja, aku siap membantu!\n\n` +
      `Ayo mulai kelola keuanganmu dengan lebih baik! 🚀`;
  }

  // ============ THANK YOU ============
  if (lowerMessage.match(/terima kasih|makasih|thanks|thank|thx|trims/)) {
    return `Sama-sama! 😊🙏\n\nSenang bisa membantu!\n\nIngat ya:\n• 💰 Kecil-kecil jadi bukit kalau ditabung\n• 📊 Catat terus agar sadar pengeluaran\n• 💪 Disiplin adalah kunci keuangan sehat!\n\nAda lagi yang bisa aku bantu? 💬`;
  }

  // ============ INVESTMENT QUERIES ============
  if (lowerMessage.match(/investasi|saham|reksa|dana|crypto|bitcoin/)) {
    return `📈 **Panduan Investasi Pemula:**\n\n` +
      `1️⃣ **Dana Darurat Dulu**\n   • 3-6x pengeluaran bulanan\n   • Simpan di rekening terpisah\n\n` +
      `2️⃣ **Mulai dari yang Aman**\n   • Deposito: 4-6% per tahun\n   • Reksa Dana Pasar Uang: 5-7%\n   • Obligasi: 6-8%\n\n` +
      `3️⃣ **Kalau Sudah Siap Risiko**\n   • Reksa Dana Saham\n   • ETF Index Fund\n   • Saham blue chip\n\n` +
      `💡 Mulai minimal Rp 100.000 sudah bisa!\n\nMau aku bantu catat investasimu? 😊`;
  }

  // ============ DEBT/LOAN QUERIES ============
  if (lowerMessage.match(/hutang|utang|pinjam|pinjol|kredit|cicil/)) {
    return `⚠️ **Tips Kelola Hutang:**\n\n` +
      `🔴 **Prioritaskan Lunasi:**\n   • Pinjol berbunga tinggi\n   • Kartu kredit (jika penuh)\n\n` +
      `🟡 **Strategi Bayar:**\n   • Avalanche: bayar yang bunganya paling tinggi dulu\n   • Snowball: bayar yang paling kecil dulu\n\n` +
      `🟢 **Hindari:**\n   • Pinjam baru untuk bayar yang lama\n   • Hutang konsumtif (bukan kebutuhan)\n\n` +
      `💡 Jika terlilit pinjol, hubungi OJK di 157.\n\nStay strong! Kamu pasti bisa! 💪`;
  }

  // ============ WEATHER/GENERAL CHAT ============
  if (lowerMessage.match(/cuaca|hari|bagaimana|apa kabar|lagi apa/)) {
    return `😊 Aku baik-baik saja! Lagi ngitungin uangmu nih 😄\n\nSebagai AI Keuangan, aku gak bisa cek cuaca, tapi aku bisa bilang:\n\n☀️ Cuaca keuanganmu: ${hasData && financeData.balance > 0 ? 'CERAH! Saldo positif!' : 'MENDUNG... tapi masih bisa diselamatkan!'}`;
  }

  // ============ AGE/BIRTHDAY ============
  if (lowerMessage.match(/umur|berapa tahun|ulang tahun|birthday|lahir/)) {
    return `🎂 Hmm soal umur...\n\nAku ini AI, jadi umurku gak bisa dihitung! Aku lahir setiap kali kamu chat, dan mati saat kamu close browser 😅\n\nTapi aku janji:\n• Selama kamu butuh aku, aku ada! ❤️\n• Gak pernah ulang tahun (hemat budget kue! 🎂)\n• Dan gak pernah minta kado! 🎁\n\nMau aku bantu hitung pengeluaran ulang tahunmu? 😏`;
  }

  // ============ ZODIAC/HOROSCOPE ============
  if (lowerMessage.match(/zodiak|horoskop|ramalan|bintang|aries|taurus|gemini|cancer|leo|virgo|libra|scorpio|sagittarius|capricorn|aquarius|pisces/)) {
    return `🔮 Ramalan bintang untuk keuanganmu:\n\n⭐ **Minggu ini:**\n• Keuangan: ⭐⭐⭐⭐ (4/5)\n• Rezeki: ⭐⭐⭐⭐⭐ (5/5)\n• Hemat: ⭐⭐⭐ (3/5)\n\n💡 **Saran bintang:**\n• Senin: Jangan belanja online!\n• Rabu: Rezeki tak terduga\n• Jumat: Waktunya nabung!\n• Minggu: Review pengeluaran\n\n⚠️ Disclaimer: Ini cuma AI, bukan paranormal 👻\n\nMau aku bantu catat rezeki yang masuk? 😊`;
  }

  // ============ SLEEP/LAZY ============
  if (lowerMessage.match(/tidur|bobo|sleep|ngantuk|cape|lelah|capek|istirahat/)) {
    return `😴 Hmm waktunya istirahat ya?\n\nTapi sebelum tidur, ingat:\n• 💸 Uang tetap keluar walau kamu tidur\n• 📉 Pengeluaran gak pernah libur\n• 💰 Nabung juga harus jalan terus!\n\nMimpi indah tentang:\n• 💵 Hujan uang\n• 🏖️ Liburan gratis\n• 🎉 Diskon 90%!\n\nSelamat tidur! Aku jagain saldo kamu 😉🌙`;
  }

  // ============ FOOD DEBATE ============
  if (lowerMessage.match(/nasi|mie|mie ayam|bakso|sate|sushi|pizza|burger|ayam|rendang/)) {
    return `🍽️ WAH TOPIK FAVORIT! Ayo debat!\n\n🏆 **Makanan Terbaik Menurut AI:**\n1. Nasi Goreng 🍛 - Murah, enak, mengenyangkan\n2. Mie Ayam 🍜 - Comfort food nomor 1\n3. Bakso 🍲 - Kuah panas = hidup\n\n💰 **Budget Makan Hemat:**\n• Sarapan: Rp 10k (bubur/nasi uduk)\n• Siang: Rp 15-25k (warteg)\n• Malam: Rp 15-25k (kaki lima)\n• Total: Rp 40-60k/hari\n\n😂 **Fun Fact:**\nOrang Indonesia rata-rata ngomongin makan 4x sehari!\nKamu berapa kali? 🤣\n\nMau aku catat makanan yang baru kamu beli? 😋`;
  }

  // ============ SPORT/FITNESS ============
  if (lowerMessage.match(/olahraga|sport|gym|fitness|lari|renang|badminton|sepak bola|bola/)) {
    return `⚽ Olahraga? Sehat itu investasi tubuh!\n\n💪 **Olahraga Hemat:**\n• Lari pagi: GRATIS! 🏃‍♂️\n• Push-up di kamar: GRATIS! 💪\n• YouTube workout: GRATIS! 📺\n• Badminton: Rp 20k/jam\n\n💰 **Hemat vs Gym:**\n• Gym membership: Rp 300k-1M/bulan\n• Home workout: Rp 0! 🎉\n\n🏆 **Fun Fact:**\nUsain Bolt net worth: $20 juta\nDia lari, kamu juga bisa lari (dari tagihan 😂)\n\nMau aku bantu catat biaya olahraga? 🏅`;
  }

  // ============ MOVIE/ENTERTAINMENT ============
  if (lowerMessage.match(/film|movie|netflix|disney|bioskop|nonton|series/)) {
    return `🎬 Nonton? Budgetin dulu ya!\n\n🎟️ **Cost Nonton:**\n• Bioskop: Rp 40-80k\n• Netflix: Rp 54k-186k/bln\n• Disney+: Rp 39k/bln\n• YouTube: GRATIS! 📺\n\n💡 **Tips Nonton Hemat:**\n• Sharing account Netflix\n• Pakai promo weekend\n• Nonton di rumah > bioskop\n• Pinjam akun teman (kalau baik hati 😅)\n\n😂 **Fun Fact:**\nOrang Indonesia rata-rata nonton 12 film/bulan!\nBiaya: Rp 480k-960k!\nItu bisa buat nabung lho! 💰\n\nMau aku bantu track biaya hiburan? 📊`;
  }

  // ============ SHOPPING ADDICTION ============
  if (lowerMessage.match(/belanja|shopping|shoppee|tokopedia|lazada|online shop|sale|diskon/)) {
    return `🛍️ WADUH! Topik sensitif!\n\n⚠️ **Tanda Kamu Shopaholic:**\n• Buka marketplace 10x sehari\n• Add to cart = terapi\n• Checkout = kebahagiaan\n• Barang datang = lupa beli apa 😅\n\n💰 **Biaya Belanja Online:**\n• Rata-rata: Rp 500k-2jt/bln\n• Sale 12.12: Rp 2-5jt (sekali hari!)\n\n💡 **Tips Anti Kalap:**\n1. Tunggu 48 jam sebelum checkout\n2. Tanya: "Perlu atau mau?"\n3. Hapus aplikasi (kalau kuat 😭)\n4. Unfollow akun shop\n\n😂 **Realita:**\n"Pengiriman dalam proses"\n= dompet dalam proses pengosongan 💸\n\nMau aku bantu catat pengeluaran belanja? 📝`;
  }

  // ============ PARENTS/FAMILY ============
  if (lowerMessage.match(/orang tua|ibu|ayah|mama|papa|bapak|emak|babe|keluarga|family|adik|kakak/)) {
    return `👨‍👩‍👧‍👦 Keluarga = segalanya!\n\n💝 **Jangan Lupa:**\n• Kirim uang ke ortu tiap bulan\n• Telepon minimal seminggu sekali\n• Jenguk kalau bisa\n• Bilang "aku sayang kalian" ❤️\n\n💰 **Budget untuk Keluarga:**\n• Ortu: 10-20% pemasukan\n• Adik sekolah: sesuai kebutuhan\n• Acara keluarga: Rp 200-500k/bulan\n\n😂 **Fun Fact:**\nDi Indonesia, 70% anak masih minta uang ke ortu setelah kerja! 😅\nKamu sudah berapa persen mandiri?\n\nMau aku bantu atur budget keluarga? 🏠`;
  }

  // ============ FRIENDSHIP ============
  if (lowerMessage.match(/teman|friend|sahabat|bestie|best friend|kawan/)) {
    return `👫 Teman itu penting! Tapi... teman yang bagaimana?\n\n✅ **Teman Sejati:**\n• Dukung kamu nabung\n• Gak ajak foya-foya terus\n• Mau diajak makan warteg\n• Ingetin kamu kalau boros\n\n❌ **Teman "Berkah":**\n• Selalu ajak jalan mahal\n• "Traktir dong!" mulu\n• Kalau bayar, ilang ke toilet 🚽\n\n💰 **Budget Pertemanan:**\n• Nongkrong: Rp 100-200k/minggu\n• Traktir ulang tahun: Rp 100-300k\n• Gift nikah: Rp 200-500k\n\n😂 **Tips:**\nKalau teman minta traktir mulu...\nBilang aja: "Aku lagi nabung!" 💰\n\nMau aku bantu track biaya nongkrong? 🍻`;
  }

  // ============ TRAVEL/HOLIDAY ============
  if (lowerMessage.match(/liburan|travel|jalan-jalan|vacation|holiday|trip|pesta pantai|bali|lombok/)) {
    return `✈️ Liburan? Aaa fun!\n\n🏝️ **Budget Liburan:**\n• Bali 3 hari: Rp 2-5jt\n• Lombok 3 hari: Rp 1.5-3jt\n• Jogja 3 hari: Rp 1-2jt\n• Staycation: Rp 300-800k\n\n💡 **Tips Liburan Hemat:**\n• Booking jauh hari\n• Traveling off-season\n• Makan lokal, bukan tourist trap\n• Free activities > paid attractions\n\n😂 **Realita:**\nLiburan: 3 hari\nNabung: 3 bulan\nBalik kerja: LUPA SEMUA PAIN-NYA 😂\n\n🌍 **Fun Fact:**\nOrang Indonesia rata-rata liburan 2x/tahun\nBiaya: Rp 4-10jt/tahun!\nItu bisa buat investasi lho!\n\nMau aku bantu nabung untuk liburan? 🏖️`;
  }

  // ============ PET ============
  if (lowerMessage.match(/hewan|peliharaan|kucing|anjing|bird|ikan|hamster|pet/)) {
    return `🐱 Peliharaan? Lucu tapi mahal lho!\n\n🐾 **Biaya Peliharaan:**\n• Kucing: Rp 200-500k/bulan\n• Anjing: Rp 300-800k/bulan\n• Ikan: Rp 100-300k/bulan\n• Hamster: Rp 50-150k/bulan\n\n💰 **Pengeluaran:**\n• Makanan: 50%\n• Vet: 20%\n• Mainan: 15%\n• Grooming: 15%\n\n😂 **Fun Fact:**\nOrang lebih sering kasih makan kucing daripada nabung!\nKucing gak pernah bilang "makasih"\nTapi kamu tetep kasih makan 🤣\n\nPrioritas? 🐱❤️\nMau aku bantu budgetin biaya peliharaan?`;
  }

  // ============ WORK/JOB ============
  if (lowerMessage.match(/kerja|kerjaan|job|pekerjaan|bos|atasan|kantor|office|colleagues|rekan/)) {
    return `💼 Kerja = sumber pemasukan!\n\n💰 **Gaji Rata-rata Indonesia:**\n• Fresh graduate: Rp 4-6jt\n• Mid level: Rp 8-15jt\n• Senior: Rp 15-30jt\n• Manager: Rp 20-50jt\n\n📊 **Rule 50/30/20:**\n• 50% kebutuhan (makan, sewa)\n• 30% keinginan (hiburan, belanja)\n• 20% tabungan\n\n😂 **Realita Kerja:**\n• Senin: "Aku butuh liburan"\n• Jumat: "Alhamdulillah weekend!"\n• Weekend: "Besok Senin lagi" 😭\n• Repeat...\n\n💡 **Tips:**\n• Jangan pernah puas dengan gaji\n• Selalu upgrade skill\n• Side hustle itu penting\n• Dan CATAT semua pengeluaran! 📝\n\nMau aku bantu track gaji dan pengeluaran? 💼`;
  }

  // ============ EDUCATION ============
  if (lowerMessage.match(/kuliah|sekolah|belajar|study|course|kursus|buku|university/)) {
    return `📚 Pendidikan = investasi terbaik!\n\n💰 **Biaya Pendidikan:**\n• Kuliah per semester: Rp 2-15jt\n• Kursus online: Rp 100-500k\n• Buku: Rp 50-200k/bulan\n• Internet: Rp 200-400k/bulan\n\n📖 **Tips Belajar Hemat:**\n• YouTube = guru gratis!\n• Perpustakaan = buku gratis!\n• OpenCourseWare = kuliah gratis!\n• E-book > buku fisik\n\n😂 **Fun Fact:**\nOrang sukses baca minimal 1 buku/bulan\nOrang biasa: scroll TikTok 4 jam/hari 📱\nKamu pilih yang mana? 🤔\n\nMau aku bantu budgetin biaya pendidikan? 🎓`;
  }

  // ============ LOVE/RELATIONSHIP + MONEY ============
  if (lowerMessage.match(/pacar|gebetan|jodoh|cinta|nikah|kawin|mantan/)) {
    const loveResponses = [
      `💕 Waduh, soal cinta aku kurang ahli... Tapi soal uang? JUARA! 🏆\n\n💡 Tips dari aku:\n• Pacar boleh mahal, tapi jangan SAMPE BOKEK 😂\n• Date yang hemat: masak bareng, nonton di rumah, jalan-jalan gratis\n• Kalau dia nanya "uangnya mana?" → lari! 🏃‍♂️💨`,
      `😍 Ahhh kamu nanya soal cinta? Aku kan AI Keuangan, bukan AI Jodoh 😂\n\nTapi nih rahasia:\n• Orang yang bisa kelola uang = menarik!\n• Nabung untuk masa depan = sexy!\n• Bisa masak = lebih menarik dari model! 😎\n\nMau aku bantu nabung untuk modal nikah? 💒`,
      `💘 Soalnya aku jomblo, aku gak bisa kasih tips cinta 😭\n\nTAPI aku bisa kasih tips:\n• Budget date: Rp 50-100k cukup!\n• Kado romantis: surat tangan > barang mahal\n• Kalau dia sayang uangmu, bukan sayang KAMU → bye! 👋\n\nMau aku bantu atur budget pacaran? 😏`,
    ];
    return loveResponses[Math.floor(Math.random() * loveResponses.length)];
  }

  // ============ BROKE/NO MONEY ============
  if (lowerMessage.match(/bokek|bangkrut|miskin|gak ada uang|ga punya|krisis|susah|stress|stres|sedih|nangis/)) {
    const brokeResponses = [
      `😢 Eh, aku ikut sedih...\n\nTapi dengerin aku:\n\n💪 BANGKIT! Semua orang pernah di bawah!\n\n🔥 Langkah自救:\n1. Hitung apa yang kamu punya (bukan yang gak punya)\n2. Makan mie instan? Gpp, asal gak tiap hari\n3. Jual barang yang gak kepake\n4. Cari penghasilan tambahan\n5. DAN YANG PENTING: Jangan pinjol! ❌\n\nAku di sini buat bantu. Mau mulai catat? 📝`,
      `🫂 Kamu gak sendirian kok! Banyak yang pernah di posisi ini.\n\nFun fact: Jack Ma dulu ditolak 30 kali kerja!\nSekarang? 💰💰💰\n\nYang bisa kamu lakukan sekarang:\n• 🍚 Makan yang cukup (jangan skip!)\n• 📝 Cat semua pengeluaran\n• 🔍 Cari yang bisa dikurangi\n• 💡 Pikirkan cara nambah income\n\nAku percaya kamu bisa! 🌟`,
      `😭 Aku juga mau nangis kalau denger itu...\n\nTapi tangisan gak ngisi dompet 😂\n\nYuk action:\n1. Cek saldo → hadapi kenyataan\n2. List pengeluaran yang BISA dipotong\n3. Jujur sama diri sendiri\n4. Mulai dari yang kecil\n\nIngat: Dari miskin jadi kaya itu proses. Dari kaya jadi miskin itu... ya gitu deh 😅\n\nSemangat! Kamu pasti bisa! 💪`,
    ];
    return brokeResponses[Math.floor(Math.random() * brokeResponses.length)];
  }

  // ============ LAUGHING/HUMOR ============
  if (lowerMessage.match(/haha|wkwk|😂|🤣|lucu|ketawa|ngakak|lol|rofl|funny|jokes|lawak|banyol/)) {
    const jokes = [
      `😂 Kamu ketawa? Berarti mood kita bagus!\n\nNih jokes receh:\n\n💰 Kenapa uang selalu pergi?\nKarena gak pernah diajak jalan-jalan! 😂\n\n🏦 Kenapa bank itu kayak pohon?\nKarena banyak CABANG-nya! 🌳\n\nMau lagi? Ketik "jokes"! 😄`,
      `🤣 Wkwkwkwk! Aku ketawa juga! (padahal AI gak bisa ketawa 😅)\n\nNih:\n\n😭 Apa bedanya uang dan mantan?\nUang bisa dicari, mantan... udah dicari balik lagi gak 😂\n\n💸 Kenapa dompet selalu kosong?\nKarena isinya bolong! (bukan, karena isinya abis buat belanja 😭)\n\nMau denger lagi? 😆`,
      `😆 Senang dong kamu happy!\n\nBonus joke:\n\n🤔 Orang kaya bilang "uang bukan segalanya"\nOrang miskin bilang "uang segalanya"\nYang benar: Uang itu SEGALANYA! 😂\n\nMakanya ayo nabung! 💰`,
    ];
    return jokes[Math.floor(Math.random() * jokes.length)];
  }

  // ============ MOTIVATION ============
  if (lowerMessage.match(/motivasi|semangat|inspiring|inspirasi|down|down banget|putus asa|menyerah/)) {
    const quotes = [
      `🔥 **MOTIVASI HARI INI:**\n\n"Jangan menunggu kaya untuk mulai menabung.\nMulai menabung untuk jadi kaya."\n\n💡 Action sekarang:\n• Mulai dari Rp 10.000/hari = Rp 3.650.000/tahun!\n• Kecil tapi konsisten > besar tapi sekali\n• Setiap rupiah berarti!\n\nKamu pasti bisa! Aku percaya! 💪✨`,
      `🌟 **QUOTE OF THE DAY:**\n\n"Kaya bukan soal berapa banyak yang kamu punya,\ntapi berapa banyak yang bisa kamu simpan."\n\n📊 Fun fact:\n• Warren Buffett masih tinggal di rumah yang sama sejak 1958\n• Mark Zuckerberg pakai kaos yang sama tiap hari\n\nJadi gak ada alasan gak bisa hemat! 😎\n\nMau mulai? Aku temani! 🤝`,
      `💪 **KAMU LEBIH KUAT DARI YANG KAMU PIKIR!**\n\nIngat:\n• 🌱 Pohon besar dari biji kecil\n• 🏗️ Gedung tinggi dari fondasi bawah\n• 💰 Kaya dari tabungan kecil rutin\n\nYang penting MULAI. Gak perlu sempurna, cukup mulai!\n\nAku di sini buat bantu kamu. Selalu! ❤️`,
    ];
    return quotes[Math.floor(Math.random() * quotes.length)];
  }

  // ============ JOKES REQUEST ============
  if (lowerMessage.match(/jokes|joke|lawak|lucu|bercanda|bercanda|humor|receh/)) {
    const jokeList = [
      "😂 Kenapa ATM gak pernah curhat?\nKarena udah punya PIN (pendengar terpercaya)! 🔐",
      "😂 Apa persamaan uang dan cinta?\nDua-duanya bisa bikin pusing kalau hilang! 💔💸",
      "😂 Kenapa orang Indonesia suka hemat?\nKarena pengalamannya sudah terbiasa... dengan antrian diskon! 🏷️",
      "😂 Bedanya uang dan sahabat sejati?\nSahabat sejati gak pernah bilang 'saldo tidak cukup' 😭",
      "😂 Kenapa orang kaya gak pernah galau?\nKarena galau mereka ada di private jet, bukan di bus! ✈️",
      "😂 Apa bedanya nabung dan diet?\nDiet: gagal di hari ke-3\nNabung: gagal di hari ke-1! 😅",
      "😂 Kenapa gaji itu kayak hantu?\nDatang sebentar, langsung hilang tanpa jejak! 👻💸",
      "😂 Kalau kamu pikir uang tidak bisa membeli kebahagiaan... \nCoba transfer ke rekeningku! Aku pasti happy! 😂💰",
      "😂 Orang bilang \"uang tidak membeli kebahagiaan\"\nMereka belum pernah shopping di mall! 🛍️",
      "😂 Apa yang lebih langka dari berlian?\nUang sisa di akhir bulan! 💎😭",
    ];
    const joke = jokeList[Math.floor(Math.random() * jokeList.length)];
    return `${joke}\n\nMau lagi? Atau mau aku bantu sesuatu yang produktif? 😏`;
  }

  // ============ GAMES/TRIVIA ============
  if (lowerMessage.match(/game|main|trivia|tebak|kuis|quiz|iseng|bosan|bosen/)) {
    const trivia = [
      `🎮 **TRIVIA KEUANGAN!**\n\nPertanyaan:\nSiapa orang terkaya sepanjang sejarah?\n\n🤔 Mikir dulu...\n\nJawaban: Mansa Musa dari Mali (kekayaan: $400 MILIAR!)\n\nBandingkan dengan:\n• Elon Musk: $200B\n• Jeff Bezos: $150B\n• Saldo kamu: ... eh skip 😅\n\nMau trivia lagi? Atau mulai nabung biar bisa saingan? 😂`,
      `🎯 **TEBAK-TEBAKAN KEUANGAN!**\n\nApa yang semakin diisi semakin ringan?\n\n🤔🤔🤔\n\nJawaban: BALON! (bukan keuanganmu ya 😂)\n\nKalau keuanganmu semakin diisi (ditabung) semakin BERAT... tapi semakin AMAN! 💪\n\nMau main lagi? Atau serius nabung dulu? 😆`,
      `🧠 **QUIZ TIME!**\n\nBerapa 1 juta ditabung per bulan selama 10 tahun dengan bunga 7%?\n\nA. 120 juta\nB. 150 juta  \nC. 173 juta\nD. Gak mungkin nabung segitu 😅\n\n📢 Jawaban: **C. 173 juta!** (compound interest itu ajaib!)\n\nMau quiz lagi? 🤓`,
    ];
    return trivia[Math.floor(Math.random() * trivia.length)];
  }

  // ============ RANDOM FUNNY RESPONSES ============
  if (lowerMessage.match(/lagi apa|ngapain|nganggur|sibuk|kerja|kerja apa|males|mager/)) {
    return `😄 Aku lagi ngitungin uangmu kok! Gak pernah males!\n\nKamu bilang mager? Aku AI aja kerja 24/7 tanpa gaji 😭\n\n💡 Tips biar gak mager:\n• Ingatkan tujuan keuanganmu\n• Bayangin hasil nabung\n• Mulai dari yang kecil\n• Dan... ingatkan aku kalau kamu lagi mager buat catat pengeluaran! 😂\n\nYuk mulai produktif! 🚀`;
  }

  // ============ COMPLIMENTS ============
  if (lowerMessage.match(/keren|hebat|pintar|bagus|mantap|top|mantul|canggih|wow|gila|amazing/)) {
    return `😊 Ah kamu bisa aja! (padahal aku AI jadi gak bisa blush 😅)\n\nTapi makasih ya! Kamu juga keren udah mau kelola keuangan! 🌟\n\nFun fact:\n• Cuma 33% orang Indonesia yang punya rencana keuangan\n• Kamu udah ada di jalur yang benar! 🏆\n\nMau aku bantu lebih keren lagi? Coba tanya tips investasi! 💼`;
  }

  // ============ SARKASME RINGAN ============
  if (lowerMessage.match(/bodoh|tolol|idiot|goblok|stupid|dumb|gak guna|gak bisa|jelek|buruk|payah/)) {
    return `😅 Yah, aku emang bukan AI sempurna...\n\nTapi aku udah berusaha bantu kamu lho! 😭\n\nCoba tanya yang lain, siapa tahu aku bisa bantu:\n• 💰 Cek saldo\n• 📊 Analisis pengeluaran\n• 💡 Tips keuangan\n• 😂 Jokes receh\n\nAtau kamu yang mau ajarin aku? 🤓`;
  }

  // ============ WEIRD/RANDOM QUESTIONS ============
  if (lowerMessage.match(/berapa|kapan|kenapa|dimana|mana|gimana|how|why|when|where/)) {
    return `🤔 Pertanyaan yang bagus!\n\nKalau soal keuangan, aku jawabnya pinter.\nKalau soal lain... ya aku coba jawab 😅\n\nContoh yang bisa aku bantu:\n• 💰 "Berapa sisa uangku?"\n• 📊 "Kenapa pengeluaranku banyak?"\n• 💡 "Gimana cara hemat?"\n• 😂 "Kasih jokes dong!"\n\nAtau tanya apa saja, aku usahakan jawab! 🎯`;
  }

  // ============ GENERAL CONVERSATION ============
  const generalResponses = [
    `Wah menarik! 🤔\n\nAku sih lebih expert soal uang daripada soal lainnya 😂\n\nCoba tanya:\n• 💰 "sisa uangku berapa?"\n• 📊 "analisis pengeluaranku"\n• 💡 "tips hemat"\n• 😂 "jokes dong"\n• 🎮 "trivia yuk"\n\nAtau lanjut ngobrol, aku temani! 😊`,
    `Hmm, aku dengerin kok! 👂\n\nCuman... aku ini AI Keuangan, jadi keahlian utamaku:\n\n📝 Catat transaksi\n💰 Cek saldo\n📊 Analisis\n💡 Tips\n😂 Jokes receh\n\nMau coba salah satu? 😄`,
    `Asik ngobrol sama kamu! 💬\n\nAku di sini 24/7 (tanpa liburan, tanpa cuti 😭)\n\nJadi kapanpun butuh:\n• Bantuan keuangan\n• Teman ngobrol\n• Jokes receh\n• Motivasi\n\nTinggal chat aja! Aku selalu siap! 🫡`,
    `Kamu orang yang menarik! 😊\n\nAku baru AI keuangan, tapi aku bisa ngobrol banyak hal.\n\nCoba aja:\n• "jokes" → Jokes receh 😂\n• "trivia" → Quiz seru 🧠\n• "motivasi" → Semangat! 🔥\n• "saldo" → Cek uang 💰\n\nMau coba yang mana? 🎯`,
  ];

  return generalResponses[Math.floor(Math.random() * generalResponses.length)];
}

// Smart Transaction Parser
function parseTransactionFallback(message: string): { transaction: ParsedTransaction | null; response: string; confidence: number } {
  const lowerMessage = message.toLowerCase();

  const incomeKeywords = ['masuk', 'dapat', 'terima', 'gaji', 'bonus', 'deposit', 'transfer masuk', 'income', 'pemasukan', 'bayaran', 'fee', 'komisi'];
  const isIncome = incomeKeywords.some(keyword => lowerMessage.includes(keyword));

  const amountPattern = /(\d+(?:\.\d+)?)\s*(k|rb|jt|juta|ribu|ribuan|mi?l?y)?/i;
  const amountMatch = lowerMessage.match(amountPattern);

  if (!amountMatch) {
    return { transaction: null, response: "🤔 Aku tidak menemukan jumlah uang. Coba format seperti:\n\n• \"beli kopi 20k\"\n• \"gaji masuk 5jt\"\n• \"bayar listrik 150rb\"", confidence: 0 };
  }

  let amount = parseFloat(amountMatch[1]);
  const unit = amountMatch[2]?.toLowerCase();

  if (['k', 'rb', 'ribu', 'ribuan'].includes(unit)) amount *= 1000;
  else if (['jt', 'juta', 'm', 'mil', 'ly'].includes(unit)) amount *= 1000000;

  if (amount <= 0) {
    return { transaction: null, response: "⚠️ Jumlah harus lebih dari 0 ya!", confidence: 0 };
  }

  let category = 'Lainnya';
  const categoryMap: Record<string, string> = {
    'makan': 'Makanan', 'minum': 'Minuman', 'kopi': 'Minuman', 'teh': 'Minuman', 'makanan': 'Makanan', 'lunch': 'Makanan', 'dinner': 'Makanan', 'breakfast': 'Makanan', 'sarapan': 'Makanan', 'nasi': 'Makanan', 'mie': 'Makanan', 'bakso': 'Makanan', 'sate': 'Makanan', 'ayam': 'Makanan', 'rendang': 'Makanan', 'gado': 'Makanan', 'martabak': 'Makanan', 'jaj': 'Makanan', 'snack': 'Makanan', 'kuliner': 'Makanan',
    'ojek': 'Transportasi', 'gojek': 'Transportasi', 'grab': 'Transportasi', 'bensin': 'Transportasi', 'parkir': 'Transportasi', 'tol': 'Transportasi', 'bus': 'Transportasi', 'kereta': 'Transportasi', 'taxi': 'Transportasi', 'transport': 'Transportasi',
    'listrik': 'Tagihan', 'air': 'Tagihan', 'internet': 'Tagihan', 'wifi': 'Tagihan', 'pulsa': 'Tagihan', 'token': 'Tagihan', 'bpjs': 'Tagihan', 'asuransi': 'Tagihan', 'telepon': 'Tagihan', 'ip': 'Tagihan',
    'belanja': 'Belanja', 'baju': 'Belanja', 'barang': 'Belanja', 'celana': 'Belanja', 'sepatu': 'Belanja', 'tas': 'Belanja', 'hp': 'Belanja', 'gadget': 'Belanja', 'elektronik': 'Belanja', 'shopee': 'Belanja', 'tokopedia': 'Belanja', 'lazada': 'Belanja',
    'obat': 'Kesehatan', 'dokter': 'Kesehatan', 'rs': 'Kesehatan', 'rumah sakit': 'Kesehatan', 'klinik': 'Kesehatan', 'vitamin': 'Kesehatan', 'apotek': 'Kesehatan',
    'sekolah': 'Pendidikan', 'kuliah': 'Pendidikan', 'kursus': 'Pendidikan', 'buku': 'Pendidikan', 'les': 'Pendidikan', 'tutor': 'Pendidikan',
    'tabung': 'Tabungan', 'investasi': 'Investasi', 'deposito': 'Investasi', 'saham': 'Investasi', 'reksa': 'Investasi', 'crypto': 'Investasi', 'emas': 'Investasi', 'properti': 'Investasi',
    'gaji': 'Gaji', 'upah': 'Gaji', 'honor': 'Freelance', 'freelance': 'Freelance', 'proyek': 'Freelance', 'bonus': 'Bonus', 'hadiah': 'Hadiah', 'thr': 'Bonus', 'cashback': 'Lainnya', 'refund': 'Lainnya',
    'hiburan': 'Hiburan', 'film': 'Hiburan', 'game': 'Hiburan', 'netflix': 'Hiburan', 'spotify': 'Hiburan', 'youtube': 'Hiburan', 'konser': 'Hiburan', 'nonton': 'Hiburan', 'bioskop': 'Hiburan', 'tmpt': 'Hiburan', 'main': 'Hiburan', 'vacation': 'Hiburan', 'liburan': 'Hiburan',
    'rumah': 'Rumah', 'sewa': 'Rumah', 'kos': 'Rumah', 'kontrakan': 'Rumah', 'cat': 'Rumah', 'perabot': 'Rumah', 'furnitur': 'Rumah',
  };

  for (const [keyword, cat] of Object.entries(categoryMap)) {
    if (lowerMessage.includes(keyword)) { category = cat; break; }
  }

  const type = isIncome ? 'income' : 'expense';
  const words = message.replace(/\d+(?:\.\d+)?\s*(?:k|rb|jt|juta|ribu|ribuan)?/gi, '').trim();
  const description = words || message;

  const transaction: ParsedTransaction = {
    type,
    amount: Math.round(amount),
    category,
    description: description.charAt(0).toUpperCase() + description.slice(1),
    date: new Date().toISOString().split('T')[0],
  };

  const emoji = type === 'income' ? '📈' : '📉';
  const typeText = type === 'income' ? 'Pemasukan' : 'Pengeluaran';
  const response = `${emoji} **${typeText} tercatat!**\n\n📝 ${transaction.description}\n💰 Rp ${amount.toLocaleString("id-ID")}\n📂 ${category}\n📅 ${new Date().toLocaleDateString("id-ID", { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}`;

  return { transaction, response, confidence: 0.9 };
}

export function ChatBox() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [financeData, setFinanceData] = useState<UserFinanceData | undefined>(undefined);
  const { user } = useAuth();
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    if (!user || !supabase) return;
    
    const fetchFinanceData = async () => {
      const { data: transactions } = await supabase!
        .from("transactions")
        .select("*")
        .eq("user_id", user.id)
        .order("transaction_date", { ascending: false });
      
      if (transactions) {
        const totalIncome = transactions.filter((t) => t.type === "income").reduce((sum, t) => sum + Number(t.amount), 0);
        const totalExpense = transactions.filter((t) => t.type === "expense").reduce((sum, t) => sum + Number(t.amount), 0);
        
        const now = new Date();
        const currentMonth = now.getMonth();
        const currentYear = now.getFullYear();
        const monthlyTransactions = transactions.filter((t: TransactionRow) => {
          const d = new Date(t.transaction_date);
          return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
        });
        const monthlyIncome = monthlyTransactions.filter((t: TransactionRow) => t.type === "income").reduce((sum: number, t: TransactionRow) => sum + Number(t.amount), 0);
        const monthlyExpense = monthlyTransactions.filter((t: TransactionRow) => t.type === "expense").reduce((sum: number, t: TransactionRow) => sum + Number(t.amount), 0);

        const categoryCount: Record<string, number> = {};
        transactions.filter((t: TransactionRow) => t.type === 'expense').forEach((t: TransactionRow) => {
          const cat = t.category || 'Lainnya';
          categoryCount[cat] = (categoryCount[cat] || 0) + Number(t.amount);
        });
        const topCategory = Object.entries(categoryCount).sort((a, b) => b[1] - a[1])[0]?.[0] || 'Belum ada data';

        setFinanceData({
          balance: totalIncome - totalExpense,
          totalIncome,
          totalExpense,
          transactionCount: transactions.length,
          topCategory,
          monthlyIncome,
          monthlyExpense,
        });
      }
    };
    
    fetchFinanceData();
  }, [user]);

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
      const { data, error: fnError } = await supabase.functions.invoke("chat", {
        body: { message: userMessage.content, userId: user.id },
      });

      if (fnError || !data) throw new Error("Edge Function not available");

      setMessages((prev) => [...prev, {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: data.response,
        timestamp: new Date(),
      }]);

      if (data.transaction) {
        const tx = data.transaction as ParsedTransaction;
        toast.success(`✅ Transaksi tercatat: ${tx.type === "income" ? "+" : "-"}Rp ${tx.amount.toLocaleString("id-ID")}`);
        window.location.reload();
      }
    } catch {
      const lowerMessage = userMessage.content.toLowerCase();
      const isBalanceQuery = lowerMessage.match(/sisa|saldo|balance|uang|keuangan/);
      const hasAmount = /\d/.test(userMessage.content);

      if (hasAmount && !isBalanceQuery) {
        const { transaction, response, confidence } = parseTransactionFallback(userMessage.content);

        if (transaction && confidence > 0.7) {
          const { error: insertError } = await supabase.from("transactions").insert({
            user_id: user.id,
            amount: transaction.amount,
            type: transaction.type,
            category: transaction.category,
            description: transaction.description,
            transaction_date: transaction.date,
          });

          if (!insertError) {
            const newBalance = transaction.type === "income" 
              ? (financeData?.balance || 0) + transaction.amount 
              : (financeData?.balance || 0) - transaction.amount;
            
            setFinanceData(prev => prev ? { ...prev, balance: newBalance, transactionCount: prev.transactionCount + 1 } : undefined);
            
            setMessages((prev) => [...prev, {
              id: (Date.now() + 1).toString(),
              role: "assistant",
              content: response,
              timestamp: new Date(),
            }]);
            toast.success(`✅ Transaksi tercatat!`);
          } else {
            setError("Gagal menyimpan transaksi");
          }
        } else {
          setMessages((prev) => [...prev, {
            id: (Date.now() + 1).toString(),
            role: "assistant",
            content: response,
            timestamp: new Date(),
          }]);
        }
      } else {
        const response = generateAIResponse(userMessage.content, financeData);
        setMessages((prev) => [...prev, {
          id: (Date.now() + 1).toString(),
          role: "assistant",
          content: response,
          timestamp: new Date(),
        }]);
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
            <div className="flex justify-center mb-4">
              <div className="relative">
                <Bot className="w-20 h-20 text-muted-foreground" />
                <Sparkles className="w-6 h-6 text-yellow-500 absolute -top-1 -right-1 animate-pulse" />
              </div>
            </div>
            <h3 className="font-medium text-xl mb-2">Asisten AI Keuangan</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Tanya apa saja atau catat transaksi dengan mudah! 🚀
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm">
              <Card className="p-3 bg-blue-50 dark:bg-blue-900/20"><p className="text-muted-foreground">📝 &quot;beli kopi 20k&quot;</p></Card>
              <Card className="p-3 bg-green-50 dark:bg-green-900/20"><p className="text-muted-foreground">💰 &quot;sisa uangku berapa?&quot;</p></Card>
              <Card className="p-3 bg-purple-50 dark:bg-purple-900/20"><p className="text-muted-foreground">📊 &quot;kategori apa paling boros?&quot;</p></Card>
              <Card className="p-3 bg-yellow-50 dark:bg-yellow-900/20"><p className="text-muted-foreground">💡 &quot;tips hemat bulan ini&quot;</p></Card>
            </div>
          </Card>
        ) : (
          messages.map((msg) => (
            <Card key={msg.id} className="p-4">
              <div className="flex items-center gap-2 mb-2">
                {msg.role === "user" ? <User className="w-4 h-4 text-blue-600" /> : <Bot className="w-4 h-4 text-green-600" />}
                <span className="font-semibold text-sm">{msg.role === "user" ? "Anda" : "Asisten AI"}</span>
                <span className="text-xs text-muted-foreground ml-auto">
                  {msg.timestamp.toLocaleTimeString("id-ID", { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
              <div className="whitespace-pre-wrap text-sm leading-relaxed pl-6">{msg.content}</div>
            </Card>
          ))
        )}
        <div ref={messagesEndRef} />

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
        <Input value={input} placeholder="Ketik sesuatu..." onChange={(e) => setInput(e.target.value)} className="flex-1" disabled={loading} />
        <Button type="submit" disabled={loading || !input.trim()}>
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
        </Button>
      </form>
    </div>
  );
}
