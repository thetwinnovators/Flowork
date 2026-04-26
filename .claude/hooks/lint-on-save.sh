#!/bin/sh
# Lint a single file on save.
# Usage: .claude/hooks/lint-on-save.sh <filepath>
# Wire this into your editor's on-save hook.

FILE="$1"

if [ -z "$FILE" ]; then
  echo "Usage: lint-on-save.sh <filepath>"
  exit 1
fi

# Only lint JS/TS files
case "$FILE" in
  *.ts|*.tsx|*.js|*.jsx)
    echo "→ Linting $FILE..."
    npx eslint "$FILE" --fix --max-warnings=0
    ;;
  *)
    # Not a lintable file — exit silently
    exit 0
    ;;
esac
