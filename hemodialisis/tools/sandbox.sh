#!/usr/bin/env bash
# Runs a command in a throwaway bubblewrap box for the anatomy browser helpers,
# which launch Chromium with --no-sandbox. The box has no network, a fake HOME,
# a tmpfs /tmp, read-only /nix and fonts, the skill's scripts read-only, and the
# figure folder as the only writable host path.
set -euo pipefail
HERE="$(cd "$(dirname "$0")/.." && pwd)"
SKILL="$HOME/.pi/agent/skills/anatomy"
BWRAP="$(nix build --no-link --print-out-paths nixpkgs#bubblewrap)/bin/bwrap"
CHROME="$(nix build --no-link --print-out-paths nixpkgs#chromium)/bin/chromium"
NODE="$(nix build --no-link --print-out-paths nixpkgs#nodejs_22)/bin"
CORE="$(nix build --no-link --print-out-paths nixpkgs#coreutils)/bin"

exec "$BWRAP" \
  --unshare-all --die-with-parent --new-session \
  --ro-bind /nix /nix \
  --ro-bind /etc/fonts /etc/fonts \
  --ro-bind-try /run/current-system/sw/share/X11/fonts /run/current-system/sw/share/X11/fonts \
  --proc /proc --dev /dev --tmpfs /tmp --tmpfs /run \
  --dir /box --ro-bind "$SKILL/scripts" /box/scripts \
  --bind "$HERE" /box/fig \
  --setenv HOME /tmp/home --setenv PATH "$NODE:$CORE" \
  --setenv CHROME_PATH "$CHROME" --setenv TMPDIR /tmp \
  --chdir /box/fig \
  "$NODE/node" "$@"
