# 🏢 CEO Dashboard

A production-ready, mobile-first business intelligence platform with role-based access for Managers, MIS executives, and the CEO.

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- A [Supabase](https://supabase.com) account (free tier works)
- A [Vercel](https://vercel.com) account (for deployment)

---

## 📦 Step 1: Set Up Supabase

1. Go to [supabase.com](https://supabase.com) → **New Project**
2. Choose a name and strong password → **Create project**
3. Once created, go to **SQL Editor** (left sidebar)
4. Paste the entire contents of `supabase-schema.sql` and click **Run**
5. Go to **Project Settings → API** and copy:
   - `Project URL` → your `REACT_APP_SUPABASE_URL`
   - `anon public` key → your `REACT_APP_SUPABASE_ANON_KEY`

---

## ⚙️ Step 2: Configure Environment

```bash
cp .env.example .env
```

Edit `.env`:
```
REACT_APP_SUPABASE_URL=https://your-project-id.supabase.co
REACT_APP_SUPABASE_ANON_KEY=your-anon-public-key
```

---

## 🛠️ Step 3: Install & Run

```bash
npm install
npm start
```

Open [http://localhost:3000](http://localhost:3000)

---

## 👤 Step 4: Create Users

### Option A — Register via App UI
1. Go to `/login` → click **Register** tab
2. Fill in name, email, password, and select role
3. For the CEO account, select role **CEO**

### Option B — Manual Role Assignment (Supabase Dashboard)
After registering via the app, you can update roles directly:
```sql
-- Promote a user to CEO
UPDATE profiles SET role = 'ceo' WHERE email = 'ceo@yourcompany.com';

-- Assign a manager to a store  
UPDATE profiles SET role = 'manager', store = 'Store Alpha' WHERE email = 'manager@yourcompany.com';

-- Set MIS role
UPDATE profiles SET role = 'mis' WHERE email = 'mis@yourcompany.com';
```

---

## 🌐 Step 5: Deploy to Vercel

### Via Vercel CLI:
```bash
npm install -g vercel
vercel login
vercel
```

Follow prompts. When asked for env variables, add:
- `REACT_APP_SUPABASE_URL`
- `REACT_APP_SUPABASE_ANON_KEY`

### Via Vercel Dashboard:
1. Push code to GitHub
2. Go to [vercel.com](https://vercel.com) → **New Project**
3. Import your GitHub repository
4. Add environment variables in the **Environment Variables** section
5. Click **Deploy**

---

## 🏗️ Project Structure

```
src/
├── components/
│   ├── ceo/
│   │   ├── AttendanceSummary.jsx   # Attendance breakdown with drill-down
│   │   ├── Charts.jsx              # Recharts components (bar, line, radar)
│   │   ├── StatCard.jsx            # KPI metric cards
│   │   └── StoreRanking.jsx        # Ranked store list with progress bars
│   └── shared/
│       ├── Layout.jsx              # Navigation + page wrapper
│       └── LoadingSpinner.jsx      # Loading state component
├── hooks/
│   └── useAuth.jsx                 # Auth context + profile loading
├── lib/
│   └── supabase.js                 # Supabase client + all API functions
├── pages/
│   ├── LoginPage.jsx               # Sign in / Register + demo accounts
│   ├── ManagerPage.jsx             # Attendance entry form + records
│   ├── MISPage.jsx                 # Performance entry form + records
│   └── CEOPage.jsx                 # Full executive dashboard
├── App.jsx                         # Router + role-based redirects
└── index.css                       # Tailwind + custom styles
```

---

## 🔐 Role-Based Access

| Feature | Manager | MIS | CEO |
|---------|---------|-----|-----|
| Submit Attendance | ✅ | ❌ | ✅ |
| View Own Records | ✅ | ❌ | ✅ |
| Submit Performance Data | ❌ | ✅ | ✅ |
| CEO Dashboard | ❌ | ❌ | ✅ |
| Store Rankings | ❌ | ❌ | ✅ |
| Charts & Analytics | ❌ | ❌ | ✅ |

---

## 📊 Database Schema

| Table | Purpose |
|-------|---------|
| `profiles` | User accounts with roles |
| `stores` | Store master data |
| `attendance` | Manager's daily attendance entries |
| `performance` | MIS weekly/monthly sales data |

### Views (auto-computed)
| View | Purpose |
|------|---------|
| `attendance_summary` | Grouped by store + date |
| `monthly_performance` | Aggregated monthly KPIs |
| `store_ranking` | Stores ranked by achievement % |

---

## 📱 Mobile Features

- Sticky top navigation
- Touch-friendly toggle switches for attendance
- Responsive grid layouts
- Horizontal scroll for data tables
- Tab navigation (not sidebar) for small screens
- Prevents zoom on input focus (`maximum-scale=1`)

---

## 🛡️ Security

- Supabase Row Level Security (RLS) on all tables
- JWT-based auth (managed by Supabase)
- Role checks at both frontend router and database level
- No sensitive data in localStorage

---

## 🤝 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + Tailwind CSS 3 |
| Routing | React Router v6 |
| Charts | Recharts |
| Backend | Supabase (PostgreSQL + Auth + RLS) |
| Deployment | Vercel |
| Dates | date-fns |

---

## 📞 Support

For issues, check:
1. Supabase SQL Editor → run the schema again if tables are missing
2. Browser console for error messages
3. Supabase Auth → confirm email verification is disabled for dev/testing

To disable email confirmation in Supabase:
**Authentication → Email → Disable "Confirm email"** during development.
