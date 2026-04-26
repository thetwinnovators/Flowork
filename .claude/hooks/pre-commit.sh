#!/bin/sh
# Flowerk pre-commit hook
# Runs lint and type-check before allowing a commit.
# Install: cp .claude/hooks/pre-commit.sh .git/hooks/pre-commit && chmod +x .git/hooks/pre-commit

set -e

echo "→ Running ESLint..."
npm run lint --silent

echo "→ Type-checking..."
npx tsc --noEmit --pretty

echo "✓ Pre-commit checks passed."
