# PR Review

Review the current branch's changes against main. $ARGUMENTS

## Review checklist

### Correctness
- [ ] Logic is correct and handles edge cases
- [ ] No hardcoded values that should be configurable
- [ ] Error states are handled (loading, empty, failed)

### Security
- [ ] No credentials, tokens, or secrets in code or logs
- [ ] Supabase queries filter by `tenant_id`
- [ ] API routes validate auth before acting
- [ ] Webhook handlers verify signatures

### Frontend conventions
- [ ] Design tokens used (`text-text-primary`, `bg-surface`, etc.)
- [ ] Icons from `@remixicon/react` only
- [ ] `'use client'` only where browser APIs or state are needed
- [ ] Hover states use `hover:bg-teal-50` for interactive rows

### Code quality
- [ ] No `any` types without justification
- [ ] No dead code or unused imports
- [ ] Component files under ~300 lines; split if larger
- [ ] New shared utilities added to `src/lib/`, not duplicated inline

### Database
- [ ] New tables have RLS policies and `tenant_id`
- [ ] Migrations are in `supabase/migrations/` with sequential filenames

## Output
Run `git diff main...HEAD` to see all changes, then provide:
1. Summary of what the PR does
2. Issues found (grouped by severity)
3. Approval or changes requested
