#!/usr/bin/env bash
# One-line installer:
#   curl -fsSL https://raw.githubusercontent.com/AhmedAbdelfattah0/agentic-dev-factory/main/install.sh | bash
# Options go after `bash -s --`, for example: ... | bash -s -- --agent claude
#
# It clones the repository into ~/.agentic-dev-factory/app and hands over to
# scripts/cli.mjs, which does the install. ADF_REPO_URL and ADF_REF choose
# another source and version.
set -euo pipefail

# Everything is inside main so that a partly downloaded script runs nothing.
main() {
  local repo="${ADF_REPO_URL:-https://github.com/AhmedAbdelfattah0/agentic-dev-factory.git}"
  local dir="${HOME:?HOME is not set}/.agentic-dev-factory/app"
  local tool arg
  case "$(uname -s)" in
    MINGW* | MSYS* | CYGWIN*)
      echo "install: on Windows run: npx github:AhmedAbdelfattah0/agentic-dev-factory install" >&2; exit 1 ;;
  esac
  for arg in "$@"; do
    [ "$arg" != --home ] || { echo "install: to use another home here, set HOME=<dir> instead of --home" >&2; exit 1; }
  done
  for tool in git node; do
    command -v "$tool" >/dev/null 2>&1 || { echo "install: $tool is needed and was not found" >&2; exit 1; }
  done
  [ "$(node -p 'Number(process.versions.node.split(".")[0])')" -ge 18 ] ||
    { echo "install: Node.js 18 or later is needed" >&2; exit 1; }

  if [ -d "$dir/.git" ]; then
    # Its code is about to run: it must be a clone of the expected repository.
    [ "$(git -C "$dir" remote get-url origin)" = "$repo" ] ||
      { echo "install: $dir is a clone of another repository; nothing changed" >&2; exit 1; }
  elif [ -e "$dir" ]; then
    echo "install: $dir exists and is not a git clone; nothing changed" >&2; exit 1
  else
    mkdir -p "$(dirname "$dir")"
    git clone --quiet "$repo" "$dir"
  fi
  if [ -n "${ADF_REF:-}" ]; then set -- --version "$ADF_REF" "$@"; fi
  ADF_REPO_URL="$repo" exec node "$dir/scripts/cli.mjs" install "$@"
}
main "$@"
