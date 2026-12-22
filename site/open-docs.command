#!/usr/bin/env bash
set -euo pipefail

export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
cd "$(dirname "$0")"

TARGET="_site/index.html"
SLICK_DIR="${SLICK_CSS_DIR:-..}"
NEEDS_BUILD=0

if [ ! -f "$TARGET" ]; then
  NEEDS_BUILD=1
elif [ -n "$(find src eleventy.config.mjs -type f -newer "$TARGET" 2>/dev/null | head -n 1)" ]; then
  NEEDS_BUILD=1
elif [ -d "$SLICK_DIR/dist" ] && [ -n "$(find "$SLICK_DIR/dist" "$SLICK_DIR/package.json" -type f -newer "$TARGET" 2>/dev/null | head -n 1)" ]; then
  NEEDS_BUILD=1
fi

if [ "$NEEDS_BUILD" -eq 1 ]; then
  if command -v npm >/dev/null 2>&1; then
    echo "Building Slick CSS documentation..."
    npm run site:build
  elif [ -f "$TARGET" ]; then
    echo "Warning: npm not found; opening existing $TARGET." >&2
  else
    echo "Error: npm not found and $TARGET does not exist." >&2
    exit 1
  fi
fi

open "$TARGET"
