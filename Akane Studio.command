#!/bin/zsh
cd "${0:A:h}" || exit 1
export PATH="$PATH:/opt/homebrew/bin:/usr/local/bin"
if ! command -v node >/dev/null || ! node -e 'process.exit(Number(process.versions.node.split(".")[0]) >= 20 ? 0 : 1)'; then
  echo 'Node.js 20 以上をインストールしてください。 / Node.js 20 이상이 필요합니다.'
  echo 'https://nodejs.org/'
  exit 1
fi
exec node studio/server.cjs --open
