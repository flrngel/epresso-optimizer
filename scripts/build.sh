#!/bin/sh
set -eu
cd "$(dirname "$0")/.."

# A classic script runs from disk as well as on Pages. Inline the share card's
# images so a file-origin canvas can export them without a web server.
npx --yes esbuild@0.28.2 app.js --bundle --format=iife --target=es2022 \
  --loader:.webp=dataurl --loader:.png=dataurl --loader:.svg=dataurl \
  --minify --charset=utf8 --outfile=assets/shotshift.js
