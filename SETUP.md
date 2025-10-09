# Quick Setup Guide

Follow these steps to get Rebudget running locally.

## 1. Install Dependencies

```bash
npm install
```

## 2. Set up Supabase

### Create a Supabase Project

1. Go to [supabase.com](https://supabase.com)
2. Click "New Project"
3. Fill in your project details
4. Wait for the database to be provisioned

### Run Database Schema

1. In your Supabase dashboard, go to the **SQL Editor**
2. Click "New Query"
3. Copy the entire contents of `sql/schema.sql`
4. Paste and click "Run"

This will create:
- All tables (profiles, transactions, categories, savings_goals, credits, budgets)
- Row Level Security policies
- Triggers for auto-creating profiles and default categories
- Database views for reporting

### Get API Credentials

1. Go to **Settings** → **API** in your Supabase dashboard
2. Copy the **Project URL**
3. Copy the **anon/public** key

## 3. Configure Environment Variables

1. Open `.env.local` in the project root
2. Replace the placeholder values:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-actual-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-actual-anon-key-here
```

## 4. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## 5. Create Your Account

1. Navigate to `/signup`
2. Create a new account
3. Default categories will be auto-created for you

## You're Done!

Start tracking your finances:
- Add transactions
- Create savings goals
- Track credits/loans
- Set budgets
- View reports

---

## Troubleshooting

**Build fails with "Invalid supabaseUrl"**
- Make sure you've updated `.env.local` with real Supabase credentials

**Can't connect to database**
- Verify your Supabase project is running
- Check that the SQL schema was executed successfully
- Confirm your API keys are correct

**Authentication not working**
- Make sure Supabase Auth is enabled in your project settings
- Check that Row Level Security policies were created (they're in the schema)

**No data showing up**
- Sign up for a new account (default categories are auto-created)
- Try adding a transaction manually
- Check browser console for errors

---

For more details, see the main README.md
