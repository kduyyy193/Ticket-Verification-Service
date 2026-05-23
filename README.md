# Ticket Verification Service — Technical Test

A small backend + admin UI that issues, verifies, and revokes event tickets. It works — sort of. It also has problems. Some are obvious. Some you'll only spot if you read carefully. A few are problems where the right answer is to remove code, not add more.

## What we'd like you to do

1. Read the codebase. Run it locally if you want to. Use any AI tooling you'd normally use.
2. Write `NOTES.md` with these sections:
   - **Findings** — ranked Critical / High / Medium / Low. 3–8 sentences each: what's wrong, why it matters, how you'd fix it.
   - **What I picked to fix and why** — justify your 3–5 fixes. Name at least one finding you *didn't* fix and why.
   - **AI usage & verification** — for each fix, one line: what role AI played (full draft / partial / review only / none) and how you verified it works.
   - **Process notes** (~150–300 words) — how you read the codebase, where AI helped or misled you, what you'd do next with more time.
3. Fix **3–5 issues** of your choice in your branch. We care more about *why you stopped where you stopped* than completeness.
4. **Optional:** `FIX_PROMPTS.md` — for issues you didn't fix, write 3–6 sentence prompts another engineer or AI could use to apply the fix. File path, problem, constraint, what "done" looks like.

No time cap. Log roughly how long you spent at the top of `NOTES.md`. Hand back as a Git bundle, private repo invite, or tar.gz.

## What we care about

- **Your thinking matters more than the fix itself.** How you read the code, what you prioritized, why you chose this fix over another — that's the signal we're reading. We still expect clean, well-written code, but a clean fix with no reasoning is half the work.
- Catch the **big** issues. If you handle the criticals, missing small bugs is fine. Even better if you can explain *why* a bug is safe to leave out or defer (time constraint, low impact, blocked on a decision, etc.).
- Explain your process clearly. 8 sharp findings beats 25 fluffy ones.
- Don't over-engineer. Strong submissions often *delete* more code than they add.
- AI is welcome — but you own what you ship.

## Nice-to-haves

Starting points only. Don't treat as a checklist.

- The verify flow is the highest-stakes path. Read `routes/verify.ts` and `services/tickets.ts` together.
- Revoke + cache: issue a ticket, verify, revoke, verify again. Note what happens.
- The payment webhook is retried by real providers. What if the same `externalOrderId` arrives twice?
- Two scanners hit `/api/verify` for the same token at the same instant — read the SQL in `verifyTicket`.
- Open the admin tickets list and watch Postgres logs. What's the query shape for one page render?
- `auth.ts` — what happens on a fresh laptop with no `.env`?
- `routes/files.ts` — threat model on the `file` query parameter.
- `server/test/` — do tests actually fail when the code under test is wrong?
- Skim every file once. Comments that lie, wrappers that do nothing, try/catch that does nothing, constants that didn't need to be configurable.

---

## Stack

Node.js + Express + TypeScript, Postgres (raw SQL via `pg`), Redis. Next.js (App Router) + Tailwind. Docker Compose for Postgres + Redis. npm workspaces.

## Repo layout

```
.
├── app/                       # Next.js admin dashboard
│   └── app/
│       ├── login/
│       └── admin/             # Tickets list, issue form
├── server/
│   ├── src/
│   │   ├── index.ts
│   │   ├── auth.ts
│   │   ├── db.ts
│   │   ├── cache.ts
│   │   ├── routes/            # auth, tickets, verify, files, events
│   │   └── services/tickets.ts
│   ├── migrations/
│   └── test/
├── docker-compose.yml
└── README.md
```

## Running locally

Prerequisites: Node 20+, Docker, npm.

```sh
cp .env.example .env
docker compose up -d        # postgres :5433, redis :6379
npm install
npm run migrate
npm run seed                # 2 events, 2 users, ~50 tickets
npm run dev                 # server :3001, app :3000
```

Sign in at http://localhost:3000:

| Role  | Email                       | Password      |
|-------|-----------------------------|---------------|
| admin | `admin@ticketverify.test`   | `password123` |
| staff | `staff@ticketverify.test`   | `password123` |

## How the flow works

- **Issue** — server creates a `tickets` row and signs a JWT containing `{ ticketId, eventId }` as the QR-encoded token.
- **Verify** — `GET /api/verify?token=<jwt>` returns `{ valid: true, ticket }` or `{ valid: false, reason }`.
- **Revoke** — admin clicks *Revoke*; server marks the row `revoked`.

## API

| Method | Path                              | Auth    |
|--------|-----------------------------------|---------|
| POST   | `/api/auth/login`                 | —       |
| POST   | `/api/auth/logout`                | —       |
| GET    | `/api/auth/me`                    | —       |
| GET    | `/api/events`                     | session |
| GET    | `/api/tickets?page=1`             | session |
| POST   | `/api/tickets`                    | session |
| POST   | `/api/tickets/:id/revoke`         | session |
| POST   | `/api/webhooks/payment`           | —       |
| GET    | `/api/verify?token=<jwt>`         | —       |
| GET    | `/api/files?file=<name>`          | session |

## Commands

```sh
npm run dev          # both workspaces, hot reload
npm run migrate
npm run seed
npm test             # jest (server)
npm run lint
npm run typecheck
docker compose down -v   # full reset
```

## Conventions

- Raw SQL via `pg`, no ORM. Schema in `migrations/001_init.sql`.
- Routes export an Express `Router`, mounted in `server/src/index.ts`.
- Next.js proxies `/api/*` to Express via `next.config.ts` rewrites.
- Ticket tokens are JWTs encoding `{ ticketId, eventId }`, 30-day expiry.

## Out of scope

Email/SMS, real QR rendering, real payment integration, multi-tenancy, CI/CD, observability.
