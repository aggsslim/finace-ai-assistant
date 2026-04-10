Berikut versi **Tech Spec (Supabase Only Backend)** — semua backend logic dipusatkan di Supabase (Postgres + Edge Functions + Realtime), tanpa custom backend dari Next.js selain UI layer.

---

# 📄 Tech Spec — AI Personal Finance Chatbot (Supabase Only)

## 1. 🎯 Overview

Aplikasi web chatbot untuk manajemen keuangan personal dengan:

* Input transaksi via chat (AI)
* Penyimpanan & processing full di Supabase
* Dashboard real-time
* Insight finansial berbasis AI

---

## 2. 🧱 Tech Stack (Revised)

| Layer         | Teknologi                        |
| ------------- | -------------------------------- |
| Frontend      | Next.js (App Router)             |
| UI            | shadcn/ui + Tailwind             |
| Backend       | **Supabase Only**                |
| Database      | Supabase PostgreSQL              |
| Auth          | Supabase Auth *(Clerk dihapus)*  |
| AI Processing | Supabase Edge Functions + AI SDK |
| Realtime      | Supabase Realtime                |
| Storage       | Supabase Storage (opsional)      |

---

## 3. 🚀 Fitur Utama

### 3.1 Chat-based Input (Core)

* User kirim pesan:

  * “beli kopi 20k”
* Supabase Edge Function:

  * parsing via AI
  * simpan ke DB

---

### 3.2 Transaction System

* Insert otomatis dari chat
* Manual CRUD dari UI
* Kategori:

  * auto (AI)
  * custom user

---

### 3.3 Dashboard

* Real-time update (Supabase Realtime)
* Statistik:

  * saldo
  * pemasukan vs pengeluaran
* Chart:

  * kategori
  * tren waktu

---

### 3.4 AI Financial Insight

* Analisis:

  * pola pengeluaran
  * kebiasaan boros
* Rekomendasi:

  * saving
  * basic asset allocation

---

### 3.5 Asset Tracking

* Manual asset entry:

  * tabungan
  * investasi
* Growth tracking

---

## 4. 🔄 Arsitektur Sistem

### 4.1 High-Level Flow

```txt
Frontend (Next.js)
   ↓
Supabase Client SDK
   ↓
PostgreSQL (DB)
   ↓
Edge Functions (AI Processing)
   ↓
Realtime → UI Update
```

---

### 4.2 Chat Flow (Supabase Native)

```txt
User Input
   ↓
Supabase Edge Function (/chat)
   ↓
AI Parsing (LLM via API)
   ↓
Extract JSON
   ↓
Insert → transactions table
   ↓
Return response ke frontend
```

---

## 5. 🗄️ Database Schema

### 5.1 profiles

```sql
id uuid primary key references auth.users(id)
email text
created_at timestamp
```

---

### 5.2 transactions

```sql
id uuid primary key
user_id uuid references auth.users(id)
amount numeric
type text check (type in ('income','expense'))
category text
description text
transaction_date timestamp
created_at timestamp default now()
```

---

### 5.3 categories

```sql
id uuid primary key
user_id uuid
name text
type text
```

---

### 5.4 assets

```sql
id uuid primary key
user_id uuid
name text
type text
value numeric
created_at timestamp
```

---

### 5.5 chat_logs

```sql
id uuid primary key
user_id uuid
message text
response text
created_at timestamp
```

---

## 6. ⚙️ Supabase Features Usage

### 6.1 Supabase Auth

* Email/password / OAuth
* Auto-create row di `profiles`

---

### 6.2 Row Level Security (WAJIB)

Contoh:

```sql
CREATE POLICY "Users can access own data"
ON transactions
FOR ALL
USING (auth.uid() = user_id);
```

---

### 6.3 Realtime

* Subscribe ke:

  * `transactions`
  * `assets`
* Auto refresh dashboard tanpa reload

---

### 6.4 Edge Functions (Core Logic)

#### Endpoint: `/functions/v1/chat`

**Flow:**

1. Terima input user
2. Kirim ke AI (OpenAI / model lain)
3. Extract:

   * amount
   * type
   * category
   * date
4. Insert ke database
5. Return response natural

---

## 7. 🧠 AI Design

### 7.1 Output Format

```json
{
  "type": "expense",
  "amount": 20000,
  "category": "food",
  "description": "kopi",
  "date": "2026-04-11"
}
```

---

### 7.2 Prompt Strategy

* Strict JSON output
* Bahasa fleksibel (Indonesia informal)
* Fallback jika gagal parsing

---

## 8. 📡 API (Supabase Native)

Tidak perlu API manual di Next.js.

Gunakan:

* `supabase.from('transactions').insert()`
* `supabase.rpc()` (untuk logic kompleks)
* Edge Functions untuk AI

---

## 9. 🧩 Frontend Structure (Next.js)

```
/app
  /dashboard
  /chat
  /transactions
  /assets

/components
  ChatBox
  TransactionList
  Charts
  SummaryCards

/lib
  supabaseClient.ts
```

---

## 10. 🔐 Security

* RLS aktif di semua tabel
* Validasi input di Edge Function
* Rate limiting (optional via middleware)

---

## 11. ⚡ Optimization

* Index:

```sql
create index on transactions(user_id);
create index on transactions(transaction_date);
```

* Aggregation:

  * pakai SQL view untuk dashboard

---

## 12. 📊 Contoh View (Dashboard)

```sql
create view monthly_summary as
select
  user_id,
  date_trunc('month', transaction_date) as month,
  sum(case when type='income' then amount else 0 end) as income,
  sum(case when type='expense' then amount else 0 end) as expense
from transactions
group by user_id, month;
```

---

## 13. 🚀 Future Scaling

* Supabase Functions queue (async AI)
* Vector DB (pgvector) untuk memory chat
* Multi-currency support
* Budgeting system
