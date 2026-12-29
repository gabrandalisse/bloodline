#!/usr/bin/env sh
set -eu

target="${1:-all}"

build_native() {
  mkdir -p target/native
  echo "Building native binary -> target/native/bloodline"
  blood build bloodline.app.main -o target/native/bloodline
}

build_wasm() {
  mkdir -p target/wasm
  echo "Building WebAssembly module -> target/wasm/surface.wasm"
  blood build --target wasm32-unknown-unknown --emit cdylib bloodline.app.web.main -o target/wasm/surface.wasm
  cp target/wasm/surface.wasm target/wasm/bloodline.wasm
  cp packages/app/web/index.html target/wasm/index.html
  cp packages/app/web/bloodline_web.js target/wasm/bloodline_web.js

  # Copy Blood's official ui.web browser renderer/host JS modules from the locked package cache.
  ui_web_js="$(find "${XDG_CACHE_HOME:-$HOME/.cache}/blood" -path '*/js/host.js' -print -quit 2>/dev/null || true)"
  if [ -n "$ui_web_js" ]; then
    ui_web_dir="$(dirname "$ui_web_js")"
    cp "$ui_web_dir"/*.js target/wasm/
    chmod 644 target/wasm/*.js
  else
    echo "Warning: ui.web/js/host.js not found in cache; browser UI host will be incomplete." >&2
  fi
}

case "$target" in
  native)
    build_native
    ;;
  wasm)
    build_wasm
    ;;
  all)
    build_native
    build_wasm
    ;;
  *)
    echo "Usage: $0 [native|wasm|all]" >&2
    exit 1
    ;;
esac
