# API Rules — Flowerk.io

These rules apply to all files in `src/app/api/` and server actions in `src/lib/`.

## Authentication — always first
Every API route handler must validate the authenticated user before doing anything else:

```typescript
// Pattern for API routes
export async function POST(req: Request) {
  const { user, tenant, role } = await getAuth()
  if (!user) return new Response('Unauthorized', { status: 401 })
  if (role === 'staff' && requiresAdmin) return new Response('Forbidden', { status: 403 })
  // ... rest of handler
}
```

## Input validation — always Zod
Parse and validate all request bodies with a Zod schema before using any values:

```typescript
const body = await req.json()
const result = MySchema.safeParse(body)
if (!result.success) {
  return Response.json({ error: result.error.flatten() }, { status: 400 })
}
const { field1, field2 } = result.data
```

## Response conventions
- Success: `Response.json(data, { status: 200 })` or `201` for creates
- Validation error: `Response.json({ error: ... }, { status: 400 })`
- Auth error: `Response.json({ error: 'Unauthorized' }, { status: 401 })`
- Forbidden: `Response.json({ error: 'Forbidden' }, { status: 403 })`
- Not found: `Response.json({ error: 'Not found' }, { status: 404 })`
- Server error: `Response.json({ error: 'Internal error' }, { status: 500 })` — never expose stack traces

## Webhook handlers
- Always verify the webhook signature before processing (Stripe, Resend, etc.)
- Return `200` quickly — offload heavy work to a BullMQ job
- Webhook endpoints are public routes — they must verify origin via HMAC, not session auth

## Logging
- Use `console.error` for server errors that need attention
- Pass all values through `maskSensitive()` from `src/lib/logs/maskSensitive.ts` before logging
- Never log: credentials, auth tokens, full request bodies with PII, Stripe keys

## BullMQ job dispatch
- Enqueue jobs from API routes using the shared queue client — never do heavy work inline in a request handler
- Jobs must be idempotent (safe to run multiple times with the same result)
- Include `tenantId` in every job payload for isolation

## Rate limiting
- Sensitive endpoints (auth, webhook, credential update) should be rate-limited
- Check `src/app/api/` for existing rate-limit middleware patterns before rolling your own

## AI usage
- Claude API calls go through `src/lib/` helper functions — never called directly in API routes
- AI output is advisory only — it must not directly trigger portal submissions
- Always include a `max_tokens` limit on Claude API calls to prevent runaway costs
