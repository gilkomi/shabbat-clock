#!/usr/bin/env bash
# Run the test suite inside the Linux dev image. Usage: scripts/test.sh [pytest args]
set -euo pipefail
cd "$(dirname "$0")/.."
IMAGE=shabbat-clock-dev
if ! docker image inspect "$IMAGE" >/dev/null 2>&1; then
  docker build -t "$IMAGE" -f dev/Dockerfile .
fi
MSYS_NO_PATHCONV=1 docker run --rm -v "$(pwd -W 2>/dev/null || pwd):/repo" "$IMAGE" python -m pytest "$@"
