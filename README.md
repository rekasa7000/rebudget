# Rebudget — Personal Budget Manager MVP

A production-ready budgeting application built with Next.js 15, TypeScript, Supabase, and shadcn/ui.

## Features

- **Authentication** - Secure email/password signup and login with Supabase Auth
- **Transactions** - Track income and expenses with categories
- **Savings Goals** - Create and monitor progress toward savings targets
- **Credits & Loans** - Manage credit cards, loans, and mortgages
- **Budgets** - Set monthly spending limits by category
- **Reports** - Visual insights with charts and category breakdowns
- **Responsive UI** - Clean interface with shadcn components and Tailwind CSS

## Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **Database**: PostgreSQL via Supabase
- **Auth**: Supabase Auth
- **UI**: shadcn/ui + Tailwind CSS 4
- **Charts**: Recharts
- **Deployment**: Vercel (recommended)

## Setup Instructions

### 1. Prerequisites

- Node.js 18+ installed
- A Supabase account (free tier works)

### 2. Create Supabase Project

1. Go to [supabase.com](https://supabase.com) and create a new project
2. Wait for the database to initialize
3. Go to **SQL Editor** and run the entire contents of `sql/schema.sql`
4. This will create:
   - All necessary tables (profiles, transactions, categories, savings_goals, credits, budgets)
   - Row Level Security policies
   - Database triggers for auto-creating profiles and default categories
   - Useful views for reporting

### 3. Configure Environment Variables

1. Copy `.env.local` to create your environment file
2. Get your Supabase credentials:
   - Go to **Settings** > **API** in your Supabase dashboard
   - Copy the **Project URL** and **anon/public key**
3. Update `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
```

### 4. Install Dependencies

```bash
npm install
```

### 5. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to see the app.

## Project Structure

```
rebudget/
├── app/                       # Next.js app directory
│   ├── dashboard/            # Protected dashboard routes
│   │   ├── page.tsx          # Dashboard home
│   │   ├── transactions/     # Transactions CRUD
│   │   ├── savings/          # Savings goals
│   │   ├── credits/          # Credits/loans management
│   │   ├── budgets/          # Budget tracking
│   │   └── reports/          # Charts and insights
│   ├── login/                # Login page
│   ├── signup/               # Signup page
│   └── layout.tsx            # Root layout
├── components/               # Reusable React components
│   ├── ui/                   # shadcn components
│   ├── header.tsx            # Navigation header
│   ├── *-form.tsx            # Form components
│   └── *-chart.tsx           # Chart components
├── lib/
│   ├── supabase/             # Supabase client utilities
│   │   ├── client.ts         # Browser client
│   │   ├── server.ts         # Server client
│   │   └── middleware.ts     # Auth middleware
│   └── utils.ts              # Utility functions
├── sql/
│   └── schema.sql            # Database schema
└── middleware.ts             # Next.js middleware for auth
```

## Usage

### First Time Setup

1. **Sign Up**: Create an account at `/signup`
2. **Auto-Setup**: Default income/expense categories are created automatically
3. **Add Transaction**: Go to Transactions and add your first income/expense
4. **Create Goals**: Set up savings goals in the Savings section
5. **Track Debt**: Add any loans or credit cards in Credits
6. **Set Budgets**: Create monthly budgets by category
7. **View Reports**: Check the Reports page for visual insights

### Key Workflows

**Adding a Transaction**
1. Navigate to Transactions
2. Click "Add Transaction"
3. Select category, enter amount, date, and optional note
4. Submit

**Creating a Savings Goal**
1. Go to Savings
2. Click "New Goal"
3. Enter name, target amount, and optional due date
4. Add contributions as you save

**Managing Credits**
1. Navigate to Credits
2. Click "Add Credit"
3. Enter loan/credit details (principal, balance, interest rate, etc.)
4. Record payments to track payoff progress

**Setting Budgets**
1. Go to Budgets
2. Click "New Budget"
3. Select expense category and set spending limit
4. System auto-calculates spent amount based on transactions

## Database Schema Highlights

- **RLS (Row Level Security)**: Users can only access their own data
- **Auto-triggers**: Profile creation and default categories on signup
- **Constraints**: Proper validations on amounts, dates, and relationships
- **Views**: Optimized queries for monthly summaries and category breakdowns
- **Indexes**: Performance optimization on frequently queried columns

## Deployment

### Deploy to Vercel

1. Push your code to GitHub
2. Import project in Vercel
3. Add environment variables in Vercel dashboard
4. Deploy

### Post-Deployment

1. Test authentication flow
2. Verify database connections
3. Check all CRUD operations
4. Ensure charts render correctly

## Future Enhancements

- [ ] Recurring transactions automation
- [ ] CSV import/export
- [ ] Multi-currency support
- [ ] Budget alerts and notifications
- [ ] Mobile app (React Native)
- [ ] Shared budgets for families
- [ ] AI-powered spending insights
- [ ] Bill payment reminders

## License

MIT

## Author

Built with no compromises. Just like the Linux kernel.

---

**Note**: Update your `.env.local` with real Supabase credentials before running the app.
