#!/usr/bin/env bash
# Link the Factory skills into Claude Code and Codex and fetch the pinned
# delegate-skills relay. Safe to run again.
#
#   scripts/install.sh [--uninstall] [--home DIR]
#
# --home (or HOME) chooses where to install, for example a temporary directory.
set -euo pipefail

DELEGATE_URL="https://github.com/amElnagdy/delegate-skills"
DELEGATE_COMMIT="b61f641b8a84a8be7659de9818cabefbb0e2eefb"

repo=$(cd "$(dirname "$0")/.." && pwd -P)
home=${HOME:-}
uninstall=0

die() { printf 'install: %s\n' "$*" >&2; exit 1; }

while [ $# -gt 0 ]; do
  case "$1" in
    --uninstall) uninstall=1 ;;
    --home) [ $# -ge 2 ] || die "--home needs a directory"; home=$2; shift ;;
    -h|--help) sed -n '2,7p' "$0"; exit 0 ;;
    *) die "unknown option: $1" ;;
  esac
  shift
done
[ -n "$home" ] || die "no home directory"

targets=("$home/.claude/skills" "$home/.agents/skills")
vendor="$home/.factory/vendor/delegate-skills"

if [ "$uninstall" -eq 1 ]; then
  for dir in "${targets[@]}"; do
    # Only the links this script makes: same name, exact target.
    for skill in "$repo"/skills/factory-*; do
      link="$dir/$(basename "$skill")"
      if [ -L "$link" ] && [ "$(readlink "$link")" = "$skill" ]; then rm "$link"; echo "removed $link"; fi
    done
  done
  [ ! -d "$vendor" ] || echo "kept $vendor (delete it yourself if nothing else uses it)"
  exit 0
fi

# Check everything before changing anything.
for dir in "${targets[@]}"; do
  for skill in "$repo"/skills/factory-*; do
    link="$dir/$(basename "$skill")"
    if [ -e "$link" ] || [ -L "$link" ]; then
      [ -L "$link" ] && [ "$(readlink "$link")" = "$skill" ] ||
        die "$link already exists and is not this repository's link; nothing changed"
    fi
  done
done

if [ -e "$vendor" ] || [ -L "$vendor" ]; then
  [ -e "$vendor/.git" ] || die "$vendor exists and is not a git clone; nothing changed"
  head=$(git -C "$vendor" rev-parse HEAD) || die "cannot read $vendor; nothing changed"
  [ "$head" = "$DELEGATE_COMMIT" ] || die "$vendor is at $head, not $DELEGATE_COMMIT; nothing changed"
  changes=$(git -C "$vendor" status --porcelain) || die "cannot check $vendor; nothing changed"
  [ -z "$changes" ] || die "$vendor has local changes; nothing changed"
else
  mkdir -p "$(dirname "$vendor")"
  tmp=$(mktemp -d "$(dirname "$vendor")/.clone.XXXXXX")
  trap 'rm -rf "$tmp"' EXIT
  git clone --quiet "$DELEGATE_URL" "$tmp/repo"
  git -C "$tmp/repo" checkout --quiet --detach "$DELEGATE_COMMIT"
  mv "$tmp/repo" "$vendor"
  echo "cloned delegate-skills at $DELEGATE_COMMIT into $vendor"
fi

for dir in "${targets[@]}"; do
  mkdir -p "$dir"
  for skill in "$repo"/skills/factory-*; do
    link="$dir/$(basename "$skill")"
    [ -L "$link" ] || { ln -s "$skill" "$link"; echo "linked $link"; }
  done
done
echo "done"
