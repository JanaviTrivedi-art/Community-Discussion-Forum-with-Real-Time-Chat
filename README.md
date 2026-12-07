# Community Discussion Forum with Real-Time Chat (Campus Connect)

![Next.js](https://img.shields.io/badge/Next.js-15-black?style=flat-square&logo=next.js)
![React](https://img.shields.io/badge/React-19-149ECA?style=flat-square&logo=react)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-06B6D4?style=flat-square&logo=tailwindcss)
![NestJS](https://img.shields.io/badge/NestJS-10-E0234E?style=flat-square&logo=nestjs)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-4169E1?style=flat-square&logo=postgresql)
![Prisma](https://img.shields.io/badge/Prisma-6-2D3748?style=flat-square&logo=prisma)
![Socket.IO](https://img.shields.io/badge/Socket.IO-4.8-010101?style=flat-square&logo=socket.io)

A beginner-friendly, full-stack **Community Discussion Forum with Real-Time Chat** (**Campus Connect**) built with Next.js, React, Tailwind CSS, NestJS, PostgreSQL, Prisma, JWT authentication, and Socket.IO.

---

## 1. Project Overview

**Campus Connect** combines asynchronous threaded discussions with instant real-time channel chat so community members and students can:
- Browse, search, and filter discussion threads by topic (`General`, `Study Group`, `Q&A`, `Showcase`, `Help`).
- Publish new discussion posts, read full threads, and post replies.
- Chat live across multiple channels (`#general`, `#study-group`, `#help-desk`, `#showcase`) with persisted message history, live presence indicators, and typing indicators.
- Manage their profile stats and reply notifications.

It runs with **PostgreSQL + Prisma** for persistent storage and also includes an optional **Local Demo Mode** (`DEMO_MODE=true`) for quick local exploration without a database.

---

## 2. Key Features

- **JWT Authentication:** Secure user registration, login, password hashing (`bcryptjs`), and route/socket protection.
- **Discussion Feed & Search:** Topic filtering and keyword search across thread titles and content.
- **Threads & Comments:** Create discussions, view thread details, reply to posts, and delete your own posts.
- **Real-Time Socket.IO Chat:** Multi-room channels, persisted message history (last 50 messages per room), online user presence counters, and live typing indicators.
- **Profile & Notifications:** View authored posts and activity counts on `/profile`, and receive unread reply alerts on `/notifications`.
- **Clean Responsive UI:** Warm cream canvas (`#FBF7F0`), deep teal primary actions (`#0F766E`), and coral accents (`#E05A47`) built with Tailwind CSS.

---

## 3. Technology Stack

| Layer | Technologies |
|---|---|
| **Frontend** | Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS, Lucide Icons, `socket.io-client` |
| **Backend** | NestJS 10, TypeScript, Passport + JWT (`@nestjs/jwt`), `class-validator`, Socket.IO (`@nestjs/platform-socket.io`) |
| **Database & ORM** | PostgreSQL 16, Prisma 6 (`@prisma/client`) |
| **Deployment** | Vercel (Frontend), Render (Backend + Hosted PostgreSQL via `render.yaml`) |

---

## 4. Project Folder Structure

```text
Community-Discussion-Forum-with-Real-Time-Chat/
├── .gitignore
├── DEPLOYMENT.md                  # Step-by-step Vercel + Render + PostgreSQL guide
├── README.md
├── render.yaml                    # Render Blueprint for backend + PostgreSQL
├── docs/
│   └── screenshots/               # Application screenshots
├── backend/
│   ├── .env.example               # Production/PostgreSQL environment template
│   ├── .env.demo                  # Optional local demo environment template
│   ├── nest-cli.json
│   ├── package.json
│   ├── setup-db.ps1               # Masked local PostgreSQL setup helper
│   ├── tsconfig.json
│   ├── prisma/
│   │   ├── schema.prisma          # User, Post, Comment, ChatMessage, Notification models
│   │   └── seed.ts                # Starter demo users, threads, comments & chat messages
│   └── src/
│       ├── main.ts                # CORS, ValidationPipe, server bootstrap
│       ├── app.module.ts
│       ├── app.controller.ts      # GET /health and GET /api/health
│       ├── prisma/                # PrismaService & module
│       ├── demo/                  # Optional local demo JSON store (DemoStoreService)
│       ├── auth/                  # Register, login, JWT strategy & guard
│       ├── posts/                 # Discussions & comments endpoints
│       ├── chat/                  # Socket.IO gateway & chat history controller
│       ├── profile/               # User profile & activity stats
│       └── notifications/         # Reply notifications & mark-as-read
└── frontend/
    ├── .env.local.example         # Local frontend API/Socket URL template
    ├── .env.production.example    # Production frontend API/Socket URL template
    ├── next.config.ts
    ├── package.json
    ├── postcss.config.mjs
    ├── tailwind.config.ts
    ├── tsconfig.json
    └── src/
        ├── app/
        │   ├── layout.tsx
        │   ├── globals.css
        │   ├── page.tsx           # Community discussion feed & topic filter
        │   ├── login/page.tsx     # Sign In & Create Account
        │   ├── create/page.tsx    # Create New Discussion
        │   ├── posts/[id]/page.tsx# Thread details & comments
        │   ├── chat/page.tsx      # Real-time Socket.IO chat rooms
        │   ├── profile/page.tsx   # Member profile & authored threads
        │   └── notifications/page.tsx # Unread & read notifications
        ├── components/
        │   ├── Navbar.tsx
        │   ├── ModeBanner.tsx
        │   ├── PostCard.tsx
        │   └── ChatBox.tsx
        └── lib/
            ├── api.ts             # Typed REST fetch helper & interfaces
            └── auth.ts            # Browser auth token & user helpers
```

---

## 5. Application Screenshots

### Community Discussion Feed & Topic Filters
| Home Discussion Feed | General Topic Filter |
|---|---|
| ![Home Discussion Feed](docs/screenshots/home-discussion-feed.png) | ![General Topic Filter](docs/screenshots/topic-filter-general.png) |

| Study Group Filter | Q&A Topic Filter | Showcase Topic Filter |
|---|---|---|
| ![Study Group Filter](docs/screenshots/topic-filter-study-group.png) | ![Q&A Topic Filter](docs/screenshots/topic-filter-qa.png) | ![Showcase Topic Filter](docs/screenshots/topic-filter-showcase.png) |

### Creating Discussions, Viewing Replies & Real-Time Chat
| Create Discussion | Post Details |
|---|---|
| ![Create Discussion](docs/screenshots/create-discussion.png) | ![Post Details](docs/screenshots/post-details.png) |

| Thread Replies | Real-Time Socket.IO Chat |
|---|---|
| ![Thread Replies](docs/screenshots/post-replies.png) | ![Real-Time Chat](docs/screenshots/realtime-chat.png) |

---

## 6. Installation Instructions

### Prerequisites
- **Node.js** (v18 or newer) and **npm**
- **PostgreSQL 16** (or hosted PostgreSQL such as Render/Neon/Supabase)

Clone the repository:
```bash
git clone https://github.com/JanaviTrivedi-art/Community-Discussion-Forum-with-Real-Time-Chat.git
cd Community-Discussion-Forum-with-Real-Time-Chat
```

---

## 7. Backend Setup Instructions

```bash
cd backend
npm install
```

Copy the environment template and configure your local values:
```bash
cp .env.example .env
```
*(On Windows PowerShell, use `Copy-Item .env.example .env`.)*

---

## 8. Frontend Setup Instructions

```bash
cd ../frontend
npm install
```

Copy the local environment template:
```bash
cp .env.local.example .env.local
```
*(On Windows PowerShell, use `Copy-Item .env.local.example .env.local`.)*

---

## 9. Database and Prisma Setup

1. Create a PostgreSQL database (for example, `janavi_community_forum`) and update `DATABASE_URL` in `backend/.env`.
2. Validate the schema, generate Prisma Client, push the schema, and seed sample data:

```bash
cd backend
npx prisma validate
npx prisma generate
npx prisma db push
npm run prisma:seed
```

> **Windows PowerShell Helper:** You can also run `powershell -ExecutionPolicy Bypass -File .\backend\setup-db.ps1` to enter your PostgreSQL credentials in a masked prompt without printing secrets.

---

## 10. Environment Variable Configuration

### Backend (`backend/.env` — never committed)
See [`backend/.env.example`](backend/.env.example):

```env
DATABASE_URL="postgresql://YOUR_USER:YOUR_PASSWORD@localhost:5432/janavi_community_forum?schema=public"
JWT_SECRET="change-this-to-a-long-random-secret"
PORT=4000
FRONTEND_URL="http://localhost:3000"
DEMO_MODE=false
```

### Frontend (`frontend/.env.local` — never committed)
See [`frontend/.env.local.example`](frontend/.env.local.example):

```env
NEXT_PUBLIC_API_URL="http://localhost:4000"
NEXT_PUBLIC_SOCKET_URL="http://localhost:4000"
```

---

## 11. How to Run the Application Locally

Start the backend and frontend in two separate terminals:

**Terminal 1 — Backend (`http://localhost:4000`):**
```bash
cd backend
npm run start:dev
```

**Terminal 2 — Frontend (`http://localhost:3000`):**
```bash
cd frontend
npm run dev
```

Open **http://localhost:3000** in your browser.

### Optional: Local Demo Mode (No PostgreSQL Required)
If you want to preview the app locally without PostgreSQL, set `DEMO_MODE=true` in `backend/.env`. Demo data is stored locally in `backend/.demo-data/store.json`.

### Seeded Demo Accounts
- **Alice Rivera:** `alice@example.com` / `password123`
- **Bob Patel:** `bob@example.com` / `password123`

---

## 12. API and Real-Time Chat Overview

### REST API Endpoints (`http://localhost:4000`)
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/health`, `/api/health` | Public | Server & database connectivity status |
| `POST` | `/auth/register` | Public | Register a new user and issue JWT |
| `POST` | `/auth/login` | Public | Authenticate user and issue JWT |
| `GET` | `/auth/me` | JWT | Get current authenticated user |
| `GET` | `/posts?category=&search=` | Public | List threads with optional topic & keyword filters |
| `GET` | `/posts/:id` | Public | Fetch single thread with comments |
| `POST` | `/posts` | JWT | Create a new discussion thread |
| `DELETE` | `/posts/:id` | JWT | Delete own discussion thread |
| `POST` | `/posts/:id/comments` | JWT | Add a reply and notify the post author |
| `GET` | `/chat/messages?room=general` | Public | Fetch recent messages for a chat channel |
| `GET` | `/profile` | JWT | Get user details, stats, and authored posts |
| `GET` | `/notifications` | JWT | List user notifications and unread count |
| `PATCH` | `/notifications/read` | JWT | Mark all notifications as read |

### Socket.IO Events
- **Client → Server:** `joinRoom` (`{ room }`), `sendMessage` (`{ room, content }`), `typing` (`{ room, isTyping }`)
- **Server → Client:** `roomHistory`, `newMessage`, `roomPresence` (`{ room, onlineCount, users }`), `userTyping`, `chatError`

---

## 13. Deployment Information

This project includes production deployment configs for **Render (NestJS + PostgreSQL)** and **Vercel (Next.js)**:
- [`render.yaml`](render.yaml) — Render Blueprint for `campus-connect-backend` and `janavi-campus-connect-db`
- [`frontend/.env.production.example`](frontend/.env.production.example) — Vercel environment variables template
- [`DEPLOYMENT.md`](DEPLOYMENT.md) — Complete beginner-friendly deployment walkthrough

---

## 14. Future Improvements

- Upvoting / helpful reactions on discussions and replies
- Rich Markdown formatting and code syntax highlighting in posts
- Direct messages (1-on-1 chat) and user avatar uploads
- Pagination and email verification for production accounts