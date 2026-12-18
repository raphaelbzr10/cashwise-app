# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

- `npm run dev` — start the dev server (http://localhost:3000)
- `npm run build` / `npm start` — production build / serve
- `npm run lint` — ESLint (flat config in `eslint.config.mjs`)
- `npm test` — Vitest, single run (`npm run test:watch` to watch). One file: `npx vitest run lib/money.test.ts`
- `npm run db:generate` — create a Drizzle migration from `db/schema.ts` into `drizzle/` (commit these files)
- `npm run db:migrate` — apply migrations to the database in `DATABASE_URL` (set it in `.env.local`, see `.env.example`; needs a local Postgres)

## Next.js version warning

This is Next.js 16 / React 19 with breaking changes versus older versions. Per `AGENTS.md`, read the relevant guide in `node_modules/next/dist/docs/` (`01-app`, `02-pages`, `03-architecture`) before writing Next.js code, and heed deprecation notices.

## Architecture

Early-stage Next.js App Router project (Tailwind CSS 4 via `@tailwindcss/turbopack`, TypeScript strict, path alias `@/*` → repo root). Everything lives under `app/`:

- `app/page.tsx`, `app/layout.tsx` — still the Create Next App scaffold.
- `app/api/<name>/route.ts` — Route Handlers, which are the backend. Currently `health` (GET) and `echo` (POST, validates `name` string and `amount` finite number).

Transactions feature: `db/schema.ts` (Drizzle, Postgres) → `lib/transactions/repository.ts` (only place that touches the DB) → `lib/transactions/validation.ts` (pure validators) → handlers in `app/api/transactions` (`route.ts`, `[id]/route.ts`) → UI in `app/transactions`. Handler tests mock the repository; no test hits a real database. `next.config.ts` enables `cacheComponents`, so pages reading the DB must call `connection()` inside a `<Suspense>` boundary (see `app/transactions/page.tsx`) and `dynamic = "force-dynamic"` is not available.

Route handler pattern (see `app/api/echo/route.ts`): parse the body as `unknown`, validate manually step by step (no validation library), return `Response.json` with an explicit status, and build the response field by field rather than echoing the request body.

## Conventions (from `.github/copilot-instructions.md`)

- Chat replies to the user are in Brazilian Portuguese; code (variables, functions, types, comments, API fields) is in English.
- User-facing error messages (e.g. API `error` fields) are in Brazilian Portuguese.
- Strict TypeScript; never use `any` — use `unknown` and validate. Validate all external input (body, params, query).
- Use specific names (e.g. `amount`, not `value`, for money).
- Commits follow Conventional Commits in English, imperative mood (`feat: add transactions endpoint`).
- The user is a frontend developer learning backend: briefly explain any new backend concept when generating code.

## Money
- New code stores money as integer cents (e.g. `amountCents`), never float.
- `app/api/echo` is a throwaway demo and accepts decimals; do not use it as a model for money fields.

## API errors
- Invalid client input returns 400 with `{ error }` in Brazilian Portuguese. Never return 500 for bad input.
- Unexpected failures return 500 with a generic message. Never leak stack traces or internals.

## Workflow
- For changes touching more than one file, propose a plan and wait for my approval before editing.
- Work in small steps. After each step run `npm run lint` and `npm run build` and report the result.
- Never commit, push, or install dependencies without asking.
- Never read or print `.env` files. Never put secrets in code.

## Definition of done
- Lint and build pass, the change was exercised (e.g. a request against the endpoint), and anything not verified is listed explicitly.
