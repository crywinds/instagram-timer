# instagram-timer

You are an expert full-stack Next.js developer. Generate the COMPLETE, production-ready code for a Next.js 15 application named "IG Tracker" that can be deployed directly to Vercel.

Tech stack (must use exactly):
- Next.js 15 with App Router and TypeScript
- Tailwind CSS + shadcn/ui (include all necessary shadcn components: Button, Card, Table, Input, Label, Select, Alert, Progress, Badge, etc.)
- Prisma ORM + PostgreSQL (compatible with Vercel Postgres)
- Recharts for line charts
- lucide-react for icons
- Server Actions for all form submissions and mutations
- No authentication (personal tool, keep simple)
- All UI text must be in Traditional Chinese (繁體中文)

Project structure must include:
- prisma/schema.prisma
- package.json with all dependencies and scripts (prisma generate, dev, build, etc.)
- .env.example
- app/globals.css, app/layout.tsx, app/page.tsx (redirect to dashboard)
- Full pages under app/: dashboard, add, history, settings
- components/ folder for reusable UI
- lib/ folder for utils and db

Database schema (Prisma):
model Content {
  id          String          @id @default(cuid())
  identifier  String          @unique // e.g. "Reel 2025-02-20" or short caption
  type        ContentType     @default(post)
  postedAt    DateTime        @default(now())
  snapshots   MetricSnapshot[]
}

model MetricSnapshot {
  id         String    @id @default(cuid())
  contentId  String
  timestamp  DateTime  @default(now())
  views      Int
  likes      Int
  shares     Int
  content    Content   @relation(fields: [contentId], references: [id], onDelete: Cascade)
}

enum ContentType {
  reel
  post
}

Core features:
1. Dashboard (/):
   - Cards: 總內容數、目前 Reel 比例 (e.g. 38% with Progress bar), 平均增長率 (last 24h views/likes/shares)
   - If Reel percentage < target (from settings, default 40), show prominent red Alert: "Reel 比例為 {percent}%，低於目標 {target}%。建議立即發佈新 Reel 以提升曝光與成長！"
   - Table of recent contents: identifier, type (Badge: 綠色 Reel / 藍色 Post), latest views/likes/shares, growth % from previous snapshot (green/red color)
   - Select dropdown to view Recharts line chart for any content (views, likes, shares over time)

2. Add Data (/add):
   - Form with Server Action:
     - Content Identifier (text input, auto-suggest existing)
     - Type: Select (Reel / 一般帖子)
     - Views, Likes, Shares (number inputs)
   - On submit: if identifier new → create Content; else add new MetricSnapshot
   - Auto timestamp = now()
   - Success toast + "繼續新增" button

3. History (/history):
   - Searchable, sortable Table of all snapshots (columns: 時間, 內容, 類型, Views, Likes, Shares)
   - Filter by Reel / Post / date range

4. Settings (/settings):
   - Number input: 目標 Reel 比例 (0-100, default 40), saved in a simple Settings table or localStorage fallback
   - Display current DB stats

Growth calculation:
- For each content, sort snapshots by timestamp.
- Growth % = ((current - previous) / previous) * 100 (handle 0 as N/A)
- Show hourly growth if multiple entries.

Additional requirements:
- Fully responsive, clean modern UI with dark mode support
- Loading states, error handling, toast notifications (use sonner)
- All calculations on server side where possible
- Vercel deployment ready: provide exact steps in a README.md including "npx prisma db push", environment variables, and how to set up Vercel Postgres

Output format:
1. First, list of commands to run (npx create-next-app, shadcn init, prisma init, etc.)
2. Then, every file with full path and complete code in markdown code blocks (e.g. ```tsx app/dashboard/page.tsx ... ```)
3. Finally, a step-by-step deployment guide to Vercel.

Generate the entire project now. Do not omit any file. Make it beautiful, professional and fully functional.
