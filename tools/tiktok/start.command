#!/bin/bash
cd "$(dirname "$0")" || exit 1
if ! command -v node >/dev/null; then
  echo "Node.js is not installed. It is free. Opening the download page now."
  echo "Install it, then open this file again."
  open https://nodejs.org/en/download
  read -r -p "Press Enter to close."
  exit 1
fi
if [ ! -d node_modules/tiktok-live-connector ]; then
  echo "Setting up. This happens once and takes a minute."
  npm ci --omit=dev --no-audit --no-fund || { read -r -p "Setting up did not work. Check the internet connection. Press Enter to close."; exit 1; }
fi
node live.mjs "$@"
read -r -p "Press Enter to close."
