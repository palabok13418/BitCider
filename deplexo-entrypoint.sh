#!/bin/sh
set -eu

APP_UID=1001
APP_GID=1001
DATA_DIR="${BITCIDER_DATA_DIR:-/data/bitcider}"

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

# A mounted Deplexo volume may already be owned by UID 1001 while rejecting
# chown(2). Test access as the real app user before attempting any migration.
app_can_access_data() {
  su-exec "$APP_UID:$APP_GID" sh -c '
    directory=$1
    [ -d "$directory" ] && [ -r "$directory" ] && [ -w "$directory" ] && [ -x "$directory" ] || exit 1

    # Validate every persistent file the app may read. Interrupted atomic
    # writes leave *.tmp files behind; they are never read by the app.
    listing="$(mktemp)" || exit 1
    if ! find "$directory" -type f ! -name "*.tmp" ! -name ".bitcider-volume-owner-1001-v1" -print > "$listing"; then
      rm -f "$listing"
      exit 1
    fi
    while IFS= read -r file; do
      [ -r "$file" ] || { rm -f "$listing"; exit 1; }
    done < "$listing"
    rm -f "$listing"

    probe="$directory/.bitcider-write-probe.$$"
    (umask 077; : > "$probe") && rm -f "$probe"
  ' sh "$DATA_DIR"
}

if ! app_can_access_data; then
  echo "[BitCider] The app user cannot fully access the persistent volume; attempting ownership repair." >&2
  CHOWN_LOG="$(mktemp /tmp/bitcider-chown.XXXXXX)"
  if ! chown -R "$APP_UID:$APP_GID" "$DATA_DIR" 2>"$CHOWN_LOG"; then
    if [ -s "$CHOWN_LOG" ]; then
      echo "[BitCider] Volume ownership repair was rejected by the host (first errors):" >&2
      sed -n '1,3p' "$CHOWN_LOG" >&2
    else
      echo "[BitCider] Volume ownership repair failed." >&2
    fi
  fi
  rm -f "$CHOWN_LOG"
fi

if ! app_can_access_data; then
  echo "[BitCider] Persistent volume is not readable and writable by UID $APP_UID: $DATA_DIR" >&2
  echo "[BitCider] The host must mount this volume with access for UID/GID $APP_UID:$APP_GID; chown is not supported on this mount." >&2
  exit 1
fi

# Tighten directory permissions when the mounted filesystem permits it. Some
# managed volume drivers expose ACL-based access and do not implement chmod.
su-exec "$APP_UID:$APP_GID" chmod 700 "$DATA_DIR" 2>/dev/null || true

exec su-exec "$APP_UID:$APP_GID" "$@"
