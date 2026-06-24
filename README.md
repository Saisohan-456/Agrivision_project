# AgriVision AI

AgriVision AI is a full-stack smart farming assistant for crop recommendations, pest and disease detection, weather intelligence, crop quality grading, market intelligence, and multilingual farmer chat.

It supports SDG 2: Zero Hunger and SDG 13: Climate Action.

## Tech Stack

- Next.js, React, TypeScript, Tailwind CSS, ShadCN-style UI components, Recharts
- Next.js API Routes, PostgreSQL, Prisma ORM
- OpenAI Responses API for structured text and vision analysis
- JWT auth with optional Google Login
- Docker, Vercel, Supabase-ready deployment

## Features

- Dashboard with current weather, farm location, recommended crops, pest alerts, quality reports, and market insights
- GPS/manual farm location management with interactive map picker
- Weather widget with 7-day forecast and AI farming recommendations
- Smart crop recommendation engine using soil, water, season, weather, MSP, and market trends
- AI pest and disease detection from uploaded crop images
- AI crop quality analyzer with grade, freshness, quality score, price multiplier, and confidence chart
- Market intelligence with MSP comparison, trends, profitability, and sell/hold advice
- Multilingual assistant in English, Hindi, and Telugu with text, voice input, and voice output

## Quick Start

```bash
npm install
cp .env.example .env
npm run dev
```

Open `http://localhost:3000`.

The app runs in demo mode without API keys or a database. Add `OPENAI_API_KEY` for real AI analysis and `WEATHER_API_KEY` for live weather.

## Database Setup

```bash
docker compose up -d postgres
npm run prisma:migrate
npm run prisma:seed
npm run dev
```

Demo credentials:

- Email: `farmer@example.com`
- Password: `password123`

## Environment Variables

```bash
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/agrivision?schema=public"
JWT_SECRET="replace-with-a-long-random-secret"
OPENAI_API_KEY=""
OPENAI_MODEL="gpt-5.5"
WEATHER_API_KEY=""
NEXT_PUBLIC_GOOGLE_CLIENT_ID=""
LOG_LEVEL="info"
```

## API Routes

- `POST /api/auth`
- `GET|POST /api/weather`
- `GET|POST /api/location`
- `GET|POST /api/crops`
- `POST /api/pest-detection`
- `POST /api/crop-quality`
- `GET /api/market`
- `POST /api/chat`

All routes include validation, centralized error handling, logging, and in-memory rate limiting.

## AI Notes

OpenAI integration uses the Responses API with structured JSON outputs and vision image inputs. If `OPENAI_API_KEY` is missing, the app returns realistic demo results so internship reviewers can still run the full experience.

## Docker

```bash
docker compose up --build
```

Then open `http://localhost:3000`.
