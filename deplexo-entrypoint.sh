#!/bin/sh
set -eu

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

echo "[BitCider] Starting as UID $(id -u), GID $(id -g)."

# Deplexo containers run without CAP_SETGID/CAP_CHOWN. Select the application
# user in the Dockerfile instead of trying to switch identities at runtime.
# The persistent mount must already be accessible to this image user.
if [ ! -d "$DATA_DIR" ]; then
  if ! mkdir -p "$DATA_DIR"; then
    echo "[BitCider] Cannot create $DATA_DIR as UID $(id -u):$(id -g)." >&2
    ls -ldn /data "$DATA_DIR" 2>/dev/null >&2 || true
    exit 1
  fi
fi

if [ ! -r "$DATA_DIR" ] || [ ! -w "$DATA_DIR" ] || [ ! -x "$DATA_DIR" ]; then
  echo "[BitCider] Persistent volume $DATA_DIR is not accessible to UID $(id -u):$(id -g)." >&2
  ls -ldn /data "$DATA_DIR" 2>/dev/null >&2 || true
  exit 1
fi

# Confirm that existing account/key files can be read before accepting traffic.
# Interrupted atomic writes leave *.tmp files behind; those are not read.
LISTING="$(mktemp /tmp/bitcider-files.XXXXXX)"
trap 'rm -f "$LISTING"' EXIT HUP INT TERM
if ! find "$DATA_DIR" -type f ! -name "*.tmp" ! -name ".bitcider-volume-owner-1001-v1" -print > "$LISTING"; then
  echo "[BitCider] Could not inspect persistent files under $DATA_DIR." >&2
  exit 1
fi
while IFS= read -r file; do
  if [ ! -r "$file" ]; then
    echo "[BitCider] Existing persistent file is not readable as UID $(id -u):$(id -g): $file" >&2
    ls -ln "$file" >&2 2>/dev/null || true
    exit 1
  fi
done < "$LISTING"
rm -f "$LISTING"
trap - EXIT HUP INT TERM

PROBE="$DATA_DIR/.bitcider-write-probe.$$"
if ! (umask 077; : > "$PROBE"); then
  echo "[BitCider] Persistent volume $DATA_DIR is not writable as UID $(id -u):$(id -g)." >&2
  ls -ldn /data "$DATA_DIR" 2>/dev/null >&2 || true
  exit 1
fi
rm -f "$PROBE"

exec "$@"
