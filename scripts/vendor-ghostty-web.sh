#!/usr/bin/env bash
# Builds ghostty-web from source at a pinned commit and vendors the output into
# the playground's wwwroot. Needs git and bun.
#
#   scripts/vendor-ghostty-web.sh            # rebuild the pinned commit
#   scripts/vendor-ghostty-web.sh <sha>      # move to another commit
set -euo pipefail

repo=https://github.com/coder/ghostty-web.git
dest="$(cd "$(dirname "$0")/.." && pwd)/src/Spectre.Docs.Playground/wwwroot/lib/ghostty-web"
commit="${1:-$(cat "$dest/COMMIT")}"

work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT

git init -q "$work"
git -C "$work" fetch -q --depth 1 "$repo" "$commit"
git -C "$work" checkout -q FETCH_HEAD
sha="$(git -C "$work" rev-parse HEAD)"

# The same steps as upstream's "build" script, but with the lockfile enforced.
(
    cd "$work"
    bun install --frozen-lockfile
    bun run build:wasm
    bun run build:lib
)

rm -rf "$dest"
mkdir -p "$dest"
cp "$work"/dist/*.js "$work"/dist/index.d.ts "$dest/"
# The wasm is embedded in ghostty-web.js; no separate .wasm or UMD build is needed.
find "$work" -maxdepth 1 -type f \( -iname 'LICENSE*' -o -iname '*NOTICE*' \) -exec cp {} "$dest/" \;
chmod 644 "$dest"/*
echo "$sha" > "$dest/COMMIT"
echo "Vendored ghostty-web $sha"
