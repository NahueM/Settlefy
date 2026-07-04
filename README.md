# Settlefy

Settlefy is a local-first billing MVP for contractors and freelancers who need to track billable work, group it by client and billing period, and generate either settlement emails or invoice drafts.

## Current status

This repository is in the planning/scaffolding stage.

- SDD planning artifacts live in Engram.
- The app starts as a single-user, local-first MVP.
- Supabase/PostgreSQL/Auth/RLS are deferred until the product needs hosted persistence.
- No application code has been implemented yet.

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

## Planned stack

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
  components/
    layout/
    shared/
    ui/
  data/
    local/
    mappers/
    seed/
  domain/
    entities/
    repositories/
    services/
    valueObjects/
  features/
    auth/
    dashboard/
    clients/
    workLogs/
    billingPeriods/
    billingGeneration/
    invoices/
    settlementEmails/
    settings/
  lib/
  routes/
  types/
tests/
  unit/
  integration/
```

## Next step

Install the app tooling, rerun SDD init so tests/linting are detected, then start the first implementation slice.
