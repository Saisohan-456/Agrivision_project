# Deployment Guide

## Vercel + Supabase

1. Create a Supabase project and copy the pooled PostgreSQL connection string.
2. Add the connection string as `DATABASE_URL` in Vercel.
3. Add `JWT_SECRET`, `OPENAI_API_KEY`, `OPENAI_MODEL`, `WEATHER_API_KEY`, and `NEXT_PUBLIC_GOOGLE_CLIENT_ID`.
4. Deploy the repository to Vercel.
5. Run Prisma migration from your local machine:

```bash
npm install
npx prisma migrate deploy
npm run prisma:seed
```

## Docker

```bash
cp .env.example .env
docker compose up --build
```

For production, replace default database credentials, set a long random `JWT_SECRET`, and configure HTTPS behind a reverse proxy.

## Google Login

1. Create an OAuth web client in Google Cloud Console.
2. Add your Vercel or production domain to authorized JavaScript origins.
3. Set `NEXT_PUBLIC_GOOGLE_CLIENT_ID`.
4. The frontend sends the Google credential to `/api/auth`, where it is verified before issuing the app JWT.

## OpenAI and Weather

- `OPENAI_API_KEY` enables real pest detection, crop quality analysis, and chat answers.
- `OPENAI_MODEL` defaults to `gpt-5.5`.
- `WEATHER_API_KEY` enables OpenWeather One Call 3.0 weather data.

Without these keys, AgriVision AI uses deterministic demo fallbacks for a reliable final project presentation.
