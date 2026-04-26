# Deploy

Prepare and validate Flowerk for deployment. $ARGUMENTS

## Pre-deploy checklist

### Build
1. Run `npm run build` — confirm zero TypeScript errors and no build failures
2. Run `npm run lint` — confirm zero lint errors

### Environment variables
Confirm the following are set in the deployment environment:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `CREDENTIAL_ENCRYPTION_KEY` (32-byte hex, AES-256-GCM)
- `ANTHROPIC_API_KEY`
- `RESEND_API_KEY`
- `STRIPE_SECRET_KEY`
- `STRIPE_WEBHOOK_SECRET`
- `REDIS_URL`
- `NEXT_PUBLIC_APP_URL`

### Database
- Confirm all migrations in `supabase/migrations/` have been applied to production
- Confirm RLS is enabled on all tenant tables

### Workers
- The BullMQ worker process (`npm run worker`) is deployed separately from Next.js
- Confirm Redis is reachable from the worker environment
- Confirm Playwright/Chromium is available in the worker container

### Smoke tests after deploy
- [ ] `/login` loads and auth flow works
- [ ] `/dashboard` loads for an authenticated user
- [ ] A flow can be created and triggered
- [ ] Webhook endpoint (`/api/webhooks/*`) returns 200 for a valid test payload

Report any failures with the exact error and the file/config that needs attention.
