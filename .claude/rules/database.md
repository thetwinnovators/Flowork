# Database Rules — Flowerk.io

These rules apply to all Supabase queries, migrations, and RLS policies.

## Supabase client usage
- **Server-side** (API routes, Server Components): import from `src/lib/supabase/server.ts`
- **Client-side** (Client Components): import from `src/lib/supabase/client.ts`
- Never use the service role client in browser-side code

## Tenant isolation — mandatory
Every query on tenant data **must** include a `tenant_id` filter in application code:

```typescript
// ✅ Correct
const { data } = await supabase
  .from('flows')
  .select('*')
  .eq('tenant_id', tenantId)

// ❌ Wrong — relies solely on RLS
const { data } = await supabase.from('flows').select('*')
```

RLS policies are a safety net, not the primary access control. Both must be in place.

## Row-Level Security
- Every table with tenant data **must** have RLS enabled
- Standard policy pattern:
  ```sql
  CREATE POLICY "tenant_isolation" ON table_name
    USING (tenant_id = auth.jwt() ->> 'tenant_id');
  ```
- Admin-only tables use a founder/admin role check in the policy

## Migrations
- All schema changes go in `supabase/migrations/` as numbered SQL files
- Filename format: `YYYYMMDDHHMMSS_description.sql`
- Never modify an already-applied migration — create a new one
- Include both the change and any associated RLS policies in the same migration

## Schema conventions
- All tenant-scoped tables have: `id uuid PRIMARY KEY DEFAULT gen_random_uuid()`, `tenant_id uuid NOT NULL REFERENCES tenants(id)`, `created_at timestamptz DEFAULT now()`
- Use `timestamptz` (not `timestamp`) for all datetime columns
- Soft-delete with `deleted_at timestamptz` rather than hard deletes where audit trails matter

## Error handling
- Supabase returns `{ data, error }` — always check `error` before using `data`
- A missing row returns `data: null, error: null` (not an error) — handle this separately from a permission error
- Never expose raw Supabase error messages to the client; log server-side, return a generic message

## Credentials
- Portal credentials are stored encrypted via `src/lib/credentials/store.ts`
- Never store decrypted credentials in the database
- The encryption key comes from `CREDENTIAL_ENCRYPTION_KEY` env var only
