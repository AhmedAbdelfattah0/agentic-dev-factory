#!/usr/bin/env bash
# One-line installer:
#   curl -fsSL https://raw.githubusercontent.com/AhmedAbdelfattah0/agentic-dev-factory/main/install.sh | bash
# Options go after `bash -s --`, for example: ... | bash -s -- --agent claude
#
# The CLI reserves the home before cloning into ~/.agentic-dev-factory/app.
# ADF_REPO_URL and ADF_REF choose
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

  if [ -n "${ADF_REF:-}" ]; then set -- --version "$ADF_REF" "$@"; fi
  if [ -d "$dir/.git" ]; then
    # Its code is about to run: it must be a clone of the expected repository.
    [ "$(git -C "$dir" remote get-url origin)" = "$repo" ] ||
      { echo "install: $dir is a clone of another repository; nothing changed" >&2; exit 1; }
  elif [ -e "$dir" ]; then
    echo "install: $dir exists and is not a git clone; nothing changed" >&2; exit 1
  else
    # Run the standalone CLI as a package, not as a linked git checkout.
    local boot
    boot=$(mktemp -d "${TMPDIR:-/tmp}/adf-bootstrap.XXXXXX")
    trap 'rm -rf -- "${boot:?}"' EXIT
    git clone --quiet --bare --depth 1 "$repo" "$boot/repo.git"
    mkdir "$boot/scripts"
    git -C "$boot/repo.git" show HEAD:scripts/cli.mjs >"$boot/scripts/cli.mjs"
    ADF_REPO_URL="$repo" node "$boot/scripts/cli.mjs" install "$@"
    exit 0
  fi
  ADF_REPO_URL="$repo" exec node "$dir/scripts/cli.mjs" install "$@"
}
main "$@"
