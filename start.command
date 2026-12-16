#!/bin/bash
# Double-click on macOS to run Juby Club locally. Close this window to stop.
cd "$(dirname "$0")" || exit 1
export NVM_DIR="$HOME/.nvm"
[ -s "$NVM_DIR/nvm.sh" ] && . "$NVM_DIR/nvm.sh"
if ! command -v npm >/dev/null; then echo "Node.js ma kaynch. Installih mn https://nodejs.org"; read -r; exit 1; fi
[ -x node_modules/.bin/vite ] || npm install || { echo "npm install failed"; read -r; exit 1; }
[ -d "/Applications/Google Chrome.app" ] && export BROWSER="google chrome"
npm run local
echo "Sala. Dghet Enter."; read -r
