# Fix Issue

Fix the GitHub issue or bug described below. Follow the Flowerk conventions in CLAUDE.md.

## Issue / description
$ARGUMENTS

## Steps
1. Read the relevant files before making any changes
2. Reproduce or understand the root cause — don't guess
3. Make the minimal change that fixes the issue without breaking adjacent behaviour
4. Check that design tokens are used (not raw hex), icons are from `@remixicon/react`, and no `any` types are introduced
5. If the fix touches Supabase queries, confirm `tenant_id` filtering is present
6. If the fix touches credentials or logs, confirm `maskSensitive` is applied
7. Summarise what you changed and why
