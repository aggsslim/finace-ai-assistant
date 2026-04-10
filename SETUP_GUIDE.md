# AI Finance Assistant 🤖💰

A personal finance management app with AI-powered chat interface, built with Next.js and Supabase.

## Features ✨

- **💬 AI-Powered Chat**: Add transactions naturally by chatting
- **📊 Real-time Dashboard**: Track your finances with live updates
- **📋 Transaction Management**: Full CRUD operations
- **💰 Asset Tracking**: Monitor savings, investments, and more
- **🔐 Secure Authentication**: Supabase Auth with RLS
- **🎨 Beautiful UI**: Dark mode support with shadcn/ui components

## Tech Stack 🛠️

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 15 (App Router) |
| UI | shadcn/ui + Tailwind CSS |
| Backend | Supabase (PostgreSQL + Edge Functions) |
| Database | Supabase PostgreSQL |
| Auth | Supabase Auth |
| AI Processing | Supabase Edge Functions + OpenAI |
| Realtime | Supabase Realtime |

## Setup Instructions 🚀

### 1. Prerequisites

- Node.js 18+ and npm
- A Supabase account and project
- An OpenAI API key

### 2. Install Dependencies

```bash
npm install
```

### 3. Environment Setup

Copy the example environment file:

```bash
cp .env.example .env.local
```

Fill in your credentials in `.env.local`:

- `NEXT_PUBLIC_SUPABASE_URL`: Your Supabase project URL
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`: Your Supabase anon/public key
- `OPENAI_API_KEY`: Your OpenAI API key

### 4. Supabase Database Setup

1. Go to your Supabase Dashboard
2. Navigate to the SQL Editor
3. Copy and paste the entire content from `supabase-schema.sql`
4. Run the SQL script

This will create:
- All necessary tables (profiles, transactions, categories, assets, chat_logs)
- Row Level Security policies
- Indexes for performance
- Monthly summary view
- Auto-profile creation trigger
- Realtime subscriptions

### 5. Deploy Edge Function

The AI chat processing happens via a Supabase Edge Function.

**Option A: Using Supabase CLI**

```bash
# Install Supabase CLI
npm install -g supabase

# Login to Supabase
supabase login

# Link to your project
supabase link --project-ref your-project-ref

# Deploy the function
supabase functions deploy chat --project-ref your-project-ref
```

**Option B: Manual Deployment via Dashboard**

1. Go to Supabase Dashboard > Edge Functions
2. Create a new function named `chat`
3. Copy the content from `supabase/functions/chat/index.ts`
4. Set the following secrets in Edge Function settings:
   - `SUPABASE_URL`: Your Supabase URL
   - `SUPABASE_SERVICE_ROLE_KEY`: Your service role key
   - `OPENAI_API_KEY`: Your OpenAI API key

### 6. Configure Supabase Auth

1. In Supabase Dashboard, go to Authentication > Settings
2. Enable Email provider
3. (Optional) Configure OAuth providers if needed
4. Set your site URL to your app URL (e.g., `http://localhost:3000`)

### 7. Run the App

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Usage Guide 📖

### Adding Transactions via Chat

Simply chat your transactions in Indonesian:

- "beli kopi 20k" → Records an expense for coffee
- "gaji masuk 5 juta" → Records income
- "bayar listrik 150rb" → Records utility expense
- "transfer tabungan 500rb" → Records savings transfer

The AI will:
1. Parse your message
2. Extract transaction details
3. Save to database
4. Confirm with a formatted response

### Dashboard

The dashboard shows:
- Current balance
- Total income vs expenses
- Monthly trend chart
- Recent transactions

All data updates in real-time via Supabase Realtime.

### Managing Transactions

- **View**: Browse all transactions with type indicators
- **Add**: Click "Add Transaction" to manually create entries
- **Edit**: Click the pencil icon to modify details
- **Delete**: Click the trash icon to remove transactions

### Tracking Assets

Add assets like:
- Savings accounts
- Investments (stocks, crypto, etc.)
- Property
- Other valuables

## Project Structure 📁

```
src/
├── app/
│   ├── auth/
│   │   ├── signin/         # Sign in page
│   │   ├── signup/         # Sign up page
│   │   └── callback/       # Auth callback handler
│   ├── dashboard/          # Dashboard page
│   ├── chat/               # Chat interface
│   ├── transactions/       # Transaction management
│   └── assets/             # Asset tracking
├── components/
│   ├── ui/                 # shadcn/ui components
│   ├── sidebar.tsx         # Navigation sidebar
│   ├── app-layout.tsx      # Protected layout
│   ├── chat-box.tsx        # Chat interface
│   ├── dashboard-content.tsx  # Dashboard widgets
│   ├── transactions-list.tsx  # Transaction CRUD
│   └── assets-list.tsx     # Asset management
└── lib/
    ├── supabase.ts         # Supabase client
    ├── auth-context.tsx    # Auth provider
    ├── types.ts            # TypeScript types
    └── utils.ts            # Utility functions

supabase/
└── functions/
    └── chat/               # Edge Function for AI processing
```

## Security 🔒

- **Row Level Security (RLS)**: Users can only access their own data
- **Authentication**: All protected routes require login
- **Secure API Calls**: Edge Functions validate user identity
- **Environment Variables**: Secrets stored in `.env.local`

## Database Schema 🗄️

### Tables

- `profiles`: User profiles (auto-created on signup)
- `transactions`: Income and expense records
- `categories`: Custom transaction categories
- `assets`: Asset tracking (savings, investments)
- `chat_logs`: Chat history with AI

### Views

- `monthly_summary`: Aggregated monthly income/expenses

### Indexes

Optimized queries on:
- `transactions.user_id`
- `transactions.transaction_date`
- `transactions.type`

## Future Enhancements 🚀

- [ ] Budget tracking
- [ ] AI-powered financial insights
- [ ] Export to CSV/Excel
- [ ] Multi-currency support
- [ ] Recurring transactions
- [ ] Bill reminders
- [ ] Financial goals tracking
- [ ] pgvector for chat memory

## Troubleshooting 🔧

### "Missing Supabase environment variables"

Make sure you've created `.env.local` with the correct values.

### Edge Function not working

1. Check that the function is deployed
2. Verify all secrets are set
3. Check function logs in Supabase Dashboard

### Realtime not updating

1. Ensure RLS policies are correct
2. Check browser console for errors
3. Verify subscription in Supabase Dashboard

## License 📄

MIT

## Support 💬

For issues or questions, please check the documentation or create an issue.
