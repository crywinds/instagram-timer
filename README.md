# IG Tracker - Instagram 內容成效追蹤

一個用於追蹤 Instagram 內容觀看數、按讚數和分享數的個人工具，幫助分析內容成長趨勢。

## 技術棧

- **框架**: Next.js 15 (App Router + TypeScript)
- **樣式**: Tailwind CSS + shadcn/ui
- **資料庫**: PostgreSQL (Prisma ORM)
- **圖表**: Recharts
- **圖示**: lucide-react
- **通知**: Sonner
- **部署**: Vercel

## 功能

- **儀表板**: 總覽所有內容數據，包含統計卡片、增長趨勢和互動式圖表
- **新增資料**: 快速記錄 Instagram 內容的最新觀看數、按讚數和分享數
- **歷史記錄**: 搜尋、篩選和排序所有歷史快照資料
- **設定**: 調整目標 Reel 比例，查看資料庫統計
- **Reel 比例警告**: 當 Reel 比例低於設定目標時顯示警告
- **深色模式**: 支援淺色/深色主題切換

## 本地開發

### 前置需求

- Node.js 18+
- PostgreSQL 資料庫

### 步驟

1. **複製專案並安裝依賴**

```bash
git clone <repo-url>
cd ig-tracker
npm install
```

2. **設定環境變數**

```bash
cp .env.example .env
```

編輯 `.env` 檔案，填入您的 PostgreSQL 連線字串：

```
DATABASE_URL="postgresql://user:password@localhost:5432/ig_tracker?schema=public"
DIRECT_URL="postgresql://user:password@localhost:5432/ig_tracker?schema=public"
```

3. **初始化資料庫**

```bash
npx prisma db push
```

4. **啟動開發伺服器**

```bash
npm run dev
```

開啟 [http://localhost:3000](http://localhost:3000) 查看應用程式。

## 部署到 Vercel

### 步驟一：建立 Vercel Postgres 資料庫

1. 前往 [Vercel Dashboard](https://vercel.com/dashboard)
2. 選擇您的專案（或建立新專案）
3. 前往 **Storage** 頁籤
4. 點擊 **Create Database** → 選擇 **Postgres**
5. 完成建立後，Vercel 會自動設定 `DATABASE_URL` 和相關環境變數

### 步驟二：部署

1. 將程式碼推送到 GitHub 倉庫
2. 在 Vercel 中匯入該倉庫
3. 確認以下環境變數已設定：
   - `DATABASE_URL` (由 Vercel Postgres 自動設定)
   - `DIRECT_URL` (由 Vercel Postgres 自動設定)
4. 點擊 **Deploy**

### 步驟三：初始化資料庫結構

部署完成後，在本地執行：

```bash
# 使用 Vercel 的環境變數
npx vercel env pull .env.local
npx prisma db push
```

或在 Vercel 的設定中設定 Build Command：

```
prisma generate && prisma db push && next build
```

## 專案結構

```
├── app/
│   ├── globals.css          # 全域樣式和 CSS 變數
│   ├── layout.tsx           # 根佈局（含導航列和 Toaster）
│   ├── page.tsx             # 首頁（重定向到儀表板）
│   ├── loading.tsx          # 全域載入狀態
│   ├── not-found.tsx        # 404 頁面
│   ├── dashboard/           # 儀表板頁面
│   ├── add/                 # 新增資料頁面
│   ├── history/             # 歷史記錄頁面
│   └── settings/            # 設定頁面
├── components/
│   ├── ui/                  # shadcn/ui 元件
│   ├── nav.tsx              # 導航列
│   ├── theme-toggle.tsx     # 深色模式切換
│   ├── metric-chart.tsx     # Recharts 趨勢圖表
│   └── loading.tsx          # 載入狀態元件
├── lib/
│   ├── db.ts                # Prisma 客戶端
│   ├── utils.ts             # 工具函數
│   └── actions.ts           # Server Actions
├── prisma/
│   └── schema.prisma        # 資料庫結構定義
└── package.json
```

## 授權

MIT
