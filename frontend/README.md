# CourseNest Frontend

Production-ready React frontend for your Course Selling App backend.

## Stack

- React + TypeScript + Vite
- Tailwind CSS v4
- shadcn-style UI components
- Lucide icons
- Sonner toasts
- Framer Motion animations
- TanStack Query + Axios

## Features wired to backend

- Auth: signup, login, current user
- Course catalog and course details
- Student flow: purchase course, view own purchases
- Instructor flow: create, edit, delete own courses
- Instructor flow: add lessons to owned courses
- Role-based dashboard and protected routes

## Run locally

1. Start backend on `http://localhost:3000`
2. Open `frontend` and install packages:

```bash
npm install
```

3. Copy env:

```bash
cp .env.example .env
```

4. Start dev server:

```bash
npm run dev
```

## Build

```bash
npm run build
```

## Notes

- Default API URL is `/api` with Vite proxy to `http://localhost:3000`.
- In production, set `VITE_API_URL` to your deployed backend URL.
