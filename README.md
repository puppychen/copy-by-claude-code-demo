# 屏東縣衛生局照護平台

屏東縣政府衛生局 - 貼心到宅平台管理系統

## 技術棧

- **前端**: Next.js 14 + React 18 + TypeScript + Tailwind CSS
- **後端**: NestJS + TypeScript
- **資料庫**: PostgreSQL + Prisma ORM
- **LINE 整合**: LINE Messaging API

## 快速開始

### 環境需求

- Node.js >= 18
- pnpm >= 8
- PostgreSQL 15 (或使用 Docker)

### 安裝步驟

1. 複製專案

```bash
git clone <repository-url>
cd ptshb-admin
```

2. 安裝依賴

```bash
pnpm install
```

3. 設定環境變數

```bash
cp .env.example .env
# 編輯 .env 檔案，設定您的環境變數
```

4. 啟動 PostgreSQL (使用 Docker)

```bash
docker-compose up -d postgres
```

5. 初始化資料庫

```bash
pnpm db:push
```

6. 啟動開發伺服器

```bash
pnpm dev
```

- 前端: http://localhost:3000
- 後端 API: http://localhost:3001

## 專案結構

```
/
├── apps/
│   ├── web/                    # Next.js 前端
│   └── api/                    # NestJS 後端
├── packages/
│   └── shared/                 # 共用類型定義
├── docker-compose.yml
└── README.md
```

## 可用指令

```bash
# 開發
pnpm dev              # 同時啟動前後端
pnpm dev:web          # 僅啟動前端
pnpm dev:api          # 僅啟動後端

# 建置
pnpm build            # 建置所有專案

# 資料庫
pnpm db:generate      # 產生 Prisma Client
pnpm db:push          # 同步資料庫結構
pnpm db:migrate       # 執行遷移
pnpm db:studio        # 開啟 Prisma Studio

# Docker
docker-compose up -d  # 啟動所有服務
docker-compose down   # 停止所有服務
```

## 功能模組

### 貼心到宅平台
- 儀表板 - 統計數據與圖表分析
- 業務組別管理 - CRUD 操作
- 帳號管理 - 使用者與權限管理
- 案件管理 - 案件流程追蹤

### LINE 官方帳號
- 就醫資訊管理 - 醫療機構資料
- 衛教資訊管理 - 分類與文章
- 聊天機器人 - 自動回覆規則

## 授權

© 2024 屏東縣政府衛生局 版權所有
