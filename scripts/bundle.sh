#!/usr/bin/env bash
set -euo pipefail
npm run build
mkdir -p .private
node_modules/.bin/esbuild runtime/lambda.ts --bundle --format=esm --platform=node --target=node24 '--external:@aws-sdk/*' --outfile=.private/index.mjs
package=$(mktemp -d)/lambda.zip
zip -q -j "$package" .private/index.mjs
zip -qr "$package" dist
mv "$package" .private/lambda.zip
unzip -tq .private/lambda.zip
test "$(wc -c < .private/lambda.zip)" -lt 50000000
