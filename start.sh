#!/bin/bash
export PATH="/nix/store/igfbwifcgda365wl2ldzhrvgp72w19c4-unzip-6.0/bin:$PATH"

TMP_CORE="/tmp/.zynex_core/zynexv2-main"
CACHE_DIR="$(pwd)/zynex_cache"
WORKSPACE="$(pwd)"

# Sync workspace customisations over the extracted core
# This ensures eagle.js hot-reload and index.js startup picks up all changes
sync_workspace_to_core() {
    if [ ! -d "$TMP_CORE" ]; then return; fi
    echo "[ZYNEX-SYNC] Applying workspace changes to core..."
    cp -f "$WORKSPACE/eagle.js"                   "$TMP_CORE/eagle.js"                        2>/dev/null
    cp -f "$WORKSPACE/index.js"                   "$TMP_CORE/index.js"                        2>/dev/null
    cp -f "$WORKSPACE/server.js"                  "$TMP_CORE/server.js"                       2>/dev/null
    cp -f "$WORKSPACE/library/lib/ratelimit.js"   "$TMP_CORE/library/lib/ratelimit.js"        2>/dev/null
    # Sync all plugins from workspace eagle/ directory into the core
    mkdir -p "$TMP_CORE/eagle"
    cp -f "$WORKSPACE/eagle/"*.js "$TMP_CORE/eagle/" 2>/dev/null
    cp -f "$WORKSPACE/config.json"             "$TMP_CORE/config.json"                 2>/dev/null
    echo "[ZYNEX-SYNC] Done."
}

# ── Item 3: Fast restart — core already extracted in this container session ──
# Check for baileys specifically to ensure npm install completed successfully
if [ -d "$TMP_CORE" ] && [ -f "$TMP_CORE/index.js" ] && [ -d "$TMP_CORE/node_modules/baileys" ]; then
    echo "[ZYNEX] Core already present — skipping Telegram download..."
    sync_workspace_to_core
    exec node "$TMP_CORE/index.js"
fi

# ── Background job: once extraction completes, sync workspace + save cache ──
(
    WAITED=0
    while [ $WAITED -lt 300 ]; do
        sleep 15
        WAITED=$((WAITED + 15))
        if [ -d "$TMP_CORE" ] && [ -f "$TMP_CORE/index.js" ] && [ -d "$TMP_CORE/node_modules/baileys" ]; then
            sync_workspace_to_core
            echo "[ZYNEX-CACHE] Saving core to workspace cache..."
            mkdir -p "$CACHE_DIR"
            cp -r "$TMP_CORE/." "$CACHE_DIR/" 2>/dev/null
            echo "[ZYNEX-CACHE] Core cached successfully."
            break
        fi
    done
) &

exec node loader.js
