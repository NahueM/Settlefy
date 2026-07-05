# Settlefy

Settlefy is a local-first billing MVP for contractors and freelancers who need to track billable work, group it by client and billing period, and generate either settlement emails or invoice drafts.

## Current status

This repository is in the local-first billing MVP implementation stage.

- SDD planning artifacts live in Engram.
- The app starts as a single-user, local-first MVP.
- Current code includes a runnable React + Vite + TypeScript shell, domain services for the core billing workflow, in-memory test fixtures, and a demo dashboard summary.
- Data is local-only for the MVP. Browser-local storage can be cleared by the user, browser, profile reset, or device loss, so production use needs export/import backups before relying on it.
- Supabase/PostgreSQL/Auth/RLS are deferred until the product needs hosted persistence; repository interfaces under `src/shared/persistence` are the future adapter seam.

## MVP direction

The first implementation slice will focus on a React + Vite + TypeScript app with domain-first structure and local persistence behind repository interfaces.

Core MVP capabilities:

- Client management
- Work log management
- Billing period management
- Informal settlement email generation
- Invoice draft generation
- Invoice numbering
- Settings
- Dashboard summary

## Local commands

```bash
npm install
npm run -s typecheck
npm run -s test -- --run
```

Do not use production build as routine validation for this project.

## Local data and backup risk

The MVP is intentionally local-first and single-user. That keeps the first iteration simple, but it also means local browser data is not a durable backup. Before using Settlefy for real billing records, add an explicit export/import backup flow or wire a hosted adapter.

Future Supabase work should replace repository implementations behind the existing persistence contracts instead of calling Supabase directly from UI components.

## Stack

| Area | Choice |
|---|---|
| Frontend | React, Vite, TypeScript |
| UI | Tailwind CSS, shadcn/ui |
| Forms | React Hook Form, Zod |
| Routing | React Router |
| Dates | date-fns |
| Initial persistence | Browser-local storage, likely IndexedDB through an adapter |
| Future backend | Supabase, PostgreSQL, Supabase Auth, RLS |

## Repository structure

```txt
src/
  app/
  modules/
    billing-periods/
    clients/
    dashboard/
    invoices/
    settings/
    work-logs/
  shared/
    domain/
    persistence/
    ui/
    utils/
  test/
    fixtures/
tests/
  unit/
  integration/
```

## Next step

Run one-shot typecheck and test validation after each SDD slice, then continue through verification/archive once the local-first MVP is complete.
