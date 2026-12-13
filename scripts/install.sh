#!/usr/bin/env bash
# Link the Factory skills into Claude Code and Codex and fetch, at pinned
# commits, the delegate-skills relay and the Cloudflare security-audit skill
# (linked as factory-security-audit). Safe to run again.
#
#   scripts/install.sh [--uninstall] [--home DIR]
#
# --home (or HOME) chooses where to install, for example a temporary directory.
set -euo pipefail

DELEGATE_URL="https://github.com/amElnagdy/delegate-skills"
DELEGATE_COMMIT="b61f641b8a84a8be7659de9818cabefbb0e2eefb"
AUDIT_URL="https://github.com/cloudflare/security-audit-skill"
AUDIT_COMMIT="b76cf16b6b6b9d386f37ca15dbc8b4d292c9a7f6"

repo=$(cd "$(dirname "$0")/.." && pwd -P)
home=${HOME:-}
uninstall=0

die() { printf 'install: %s\n' "$*" >&2; exit 1; }

while [ $# -gt 0 ]; do
  case "$1" in
    --uninstall) uninstall=1 ;;
    --home) [ $# -ge 2 ] || die "--home needs a directory"; home=$2; shift ;;
    -h|--help) sed -n '2,8p' "$0"; exit 0 ;;
    *) die "unknown option: $1" ;;
  esac
  shift
done
[ -n "$home" ] || die "no home directory"
# Link targets under the home must be absolute.
case "$home" in /*) ;; *) home="$PWD/$home" ;; esac
home=${home%/}

targets=("$home/.claude/skills" "$home/.agents/skills")
vendor="$home/.factory/vendor"
vendor_names=(delegate-skills security-audit-skill)
vendor_urls=("$DELEGATE_URL" "$AUDIT_URL")
vendor_commits=("$DELEGATE_COMMIT" "$AUDIT_COMMIT")

# Each link: its name in a skills folder and its exact target.
names=()
sources=()
for skill in "$repo"/skills/factory-*; do
  names+=("$(basename "$skill")")
  sources+=("$skill")
done
names+=(factory-security-audit)
sources+=("$vendor/security-audit-skill/skills/security-audit")

if [ "$uninstall" -eq 1 ]; then
  for dir in "${targets[@]}"; do
    # Only the links this script makes: same name, exact target.
    mine=0
    for i in "${!names[@]}"; do
      [ "${names[$i]}" != factory-security-audit ] && [ -L "$dir/${names[$i]}" ] && [ "$(readlink "$dir/${names[$i]}")" = "${sources[$i]}" ] && mine=1
    done
    for i in "${!names[@]}"; do
      link="$dir/${names[$i]}"
      # The audit link points outside this checkout: remove it only where this checkout is installed.
      [ "${names[$i]}" != factory-security-audit ] || [ "$mine" -eq 1 ] || continue
      if [ -L "$link" ] && [ "$(readlink "$link")" = "${sources[$i]}" ]; then rm "$link"; echo "removed $link"; fi
    done
  done
  for name in "${vendor_names[@]}"; do
    [ ! -d "$vendor/$name" ] || echo "kept $vendor/$name (delete it yourself if nothing else uses it)"
  done
  exit 0
fi

# Check everything before changing anything.
for dir in "${targets[@]}"; do
  for i in "${!names[@]}"; do
    link="$dir/${names[$i]}"
    if [ -e "$link" ] || [ -L "$link" ]; then
      [ -L "$link" ] && [ "$(readlink "$link")" = "${sources[$i]}" ] ||
        die "$link already exists and is not this installer's link; nothing changed"
    fi
  done
done

missing=()
for i in "${!vendor_names[@]}"; do
  path="$vendor/${vendor_names[$i]}"
  if [ -e "$path" ] || [ -L "$path" ]; then
    [ -e "$path/.git" ] || die "$path exists and is not a git clone; nothing changed"
    head=$(git -C "$path" rev-parse HEAD) || die "cannot read $path; nothing changed"
    [ "$head" = "${vendor_commits[$i]}" ] || die "$path is at $head, not ${vendor_commits[$i]}; nothing changed"
    changes=$(git -C "$path" status --porcelain) || die "cannot check $path; nothing changed"
    [ -z "$changes" ] || die "$path has local changes; nothing changed"
  else
    missing+=("$i")
  fi
done

# Fetch every missing clone before moving any into place.
if [ "${#missing[@]}" -gt 0 ]; then
  mkdir -p "$vendor"
  tmp=$(mktemp -d "$vendor/.clone.XXXXXX")
  trap 'rm -rf "$tmp"' EXIT
  for i in "${missing[@]}"; do
    git clone --quiet "${vendor_urls[$i]}" "$tmp/${vendor_names[$i]}"
    git -C "$tmp/${vendor_names[$i]}" checkout --quiet --detach "${vendor_commits[$i]}"
  done
  for i in "${missing[@]}"; do
    mv "$tmp/${vendor_names[$i]}" "$vendor/${vendor_names[$i]}"
    echo "cloned ${vendor_names[$i]} at ${vendor_commits[$i]} into $vendor/${vendor_names[$i]}"
  done
fi

for dir in "${targets[@]}"; do
  mkdir -p "$dir"
  for i in "${!names[@]}"; do
    link="$dir/${names[$i]}"
    [ -L "$link" ] || { ln -s "${sources[$i]}" "$link"; echo "linked $link"; }
  done
done
echo "done"
