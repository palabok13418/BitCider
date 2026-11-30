#!/bin/sh
set -eu

APP_UID=1001
APP_GID=1001
DATA_DIR="${BITCIDER_DATA_DIR:-/data/bitcider}"
OWNERSHIP_MARKER="$DATA_DIR/.bitcider-volume-owner-1001-v1"

case "$DATA_DIR" in
  /*) ;;
  *)
    echo "[BitCider] BITCIDER_DATA_DIR must be an absolute path." >&2
    exit 1
    ;;
esac

if [ -L "$DATA_DIR" ]; then
  echo "[BitCider] Refusing to use a symlink as the persistent data directory." >&2
  exit 1
fi

mkdir -p "$DATA_DIR"

# Generated Deplexo Node images run as UID 1001, but a newly mounted /data
# volume can be root-owned. Migrate ownership once, without chmod 777 or
# running the application itself as root.
if [ ! -f "$OWNERSHIP_MARKER" ]; then
  echo "[BitCider] Aligning persistent-volume ownership for the unprivileged app user."
  chown -R "$APP_UID:$APP_GID" "$DATA_DIR"
  : > "$OWNERSHIP_MARKER"
  chown "$APP_UID:$APP_GID" "$OWNERSHIP_MARKER"
  chmod 600 "$OWNERSHIP_MARKER"
fi

chown "$APP_UID:$APP_GID" "$DATA_DIR"
chmod 700 "$DATA_DIR"

# Fail during startup, with a clear message, instead of serving account APIs
# that later fail every state-changing request with HTTP 500.
if ! su-exec "$APP_UID:$APP_GID" sh -c '
  test -r "$1" && test -w "$1" || exit 1
  probe="$1/.bitcider-write-probe.$$"
  (umask 077; : > "$probe") && rm -f "$probe"
' sh "$DATA_DIR"; then
  echo "[BitCider] Persistent volume is not writable by UID $APP_UID: $DATA_DIR" >&2
  exit 1
fi

exec su-exec "$APP_UID:$APP_GID" "$@"
