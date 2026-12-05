# PDF RAG System — Frontend

React + TypeScript (Vite) UI for auth, profile, and document upload/chat shell.

## Setup

```bash
npm install
cp .env.example .env
```

Ensure backend `FRONTEND_URL` matches this app (default dev: `http://localhost:3000`).

## Run

```bash
# Terminal 1 — backend (port 3005)
cd ../ai-pdf-rag-system-backend
npm run dev

# Terminal 2 — frontend (port 3000)
npm run dev
```

Set `VITE_API_BASE_URL=http://localhost:3005/api/v1` in `.env`.

## Routes

| Path | Description |
|------|-------------|
| `/login` | Sign in |
| `/register` | Sign up |
| `/register/verify` | Email OTP after signup |
| `/forgot-password` | Request reset |
| `/forgot-password/verify` | Reset OTP |
| `/reset-password` | New password (link or after OTP) |
| `/chat` | Chat UI + document upload (protected) |
| `/profile` | User profile (protected) |
| `/profile/change-password` | Change password (protected) |