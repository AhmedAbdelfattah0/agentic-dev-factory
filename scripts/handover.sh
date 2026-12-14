#!/usr/bin/env bash
# Hand an active Factory run over from a failed Claude lead to Codex.
#
# Called by a StopFailure hook (skills/factory-run/SKILL.md, or
# settings/factory-hooks.json for `claude --bg`) with the hook JSON on stdin.
# It never edits the session record. It acts only on a provider or account
# error, when exactly one record under <main-checkout>/.factory/sessions/ has
# "Lead: claude <this session id>" and "State: active", and <record>.stop does
# not exist. It takes the run with `mkdir <record>.handover` (if that exists, it
# does nothing), transfers the Claude transcript with the Codex plugin and
# starts `codex exec ... resume` in the background (workspace sandbox, network,
# automatic approval review). It writes its own session id and pid (owner), and
# the thread, Codex pid and log (info) into that directory; `retake` below
# relies on them. If the transfer fails or a stop appears, it removes the
# directory. It never retries, waits on Codex or restarts anything.
#
# Needs: git, node, codex, the Codex plugin for Claude Code.
# FACTORY_CODEX_COMPANION overrides where codex-companion.mjs is found.
set -uo pipefail

note() { printf 'handover: %s\n' "$*" >&2; }
# The PID namespace (Linux), so a process list from another one is never trusted.
pid_ns() { if [ -e /proc/self/ns/pid ]; then readlink /proc/self/ns/pid 2>/dev/null || echo unreadable; else echo -; fi; }

case "$(uname -s)" in
  MINGW* | MSYS* | CYGWIN*) note "automatic hand-over is not supported on Windows; nothing done"; exit 0 ;;
esac

# handover.sh retake <record> <session id> [--owner-asked]
#
# Takes the lead back from a handed-over Codex whose process has ended (BR-100,
# BR-028). Run by the Claude session's scheduled check, or by a session the
# owner resumed. Prints "retaken" and exits 0 only when it renamed
# <record>.handover to <record>.handover-returned-*; that one rename is the only
# transfer of the lead, so of several callers at most one wins. It refuses
# (exit 1, nothing changed) unless all of these hold:
# - <record>.stop does not exist;
# - the session id is the one in <record>.handover/owner (the Claude session
#   that handed over), or --owner-asked is given;
# - the record says "Lead: claude <that owner id>" or "Lead: claude <this
#   session id>" (a session the owner resumed writes its own id first, while
#   the directory still keeps everyone else off the run) and, without
#   --owner-asked, "State: active" (a Codex lead that finished or needs the
#   owner sets another state before it exits, and then nothing is taken back);
# - this runs in the same PID namespace as the hand-over did (Linux);
# - the Codex process is certainly gone: no live (non-zombie) process is the
#   hand-over script or Codex at the recorded pids, and none has the thread id
#   on its command line. A launch still in progress or any doubt means "not
#   yet". A pid reused by an unrelated process does not count.
# The checks are repeated after the process check. If a stop appears just after
# the rename, it says so and exits 1 with the directory already renamed.
# It never edits the record, and never kills, waits or restarts anything.
if [ "${1:-}" = retake ]; then
  record=${2:-} me=${3:-} asked=${4:-}
  [ -f "$record" ] && [ -n "$me" ] || { note "usage: handover.sh retake <record> <session id> [--owner-asked]"; exit 2; }
  dir="${record%.md}.handover" stop="${record%.md}.stop"
  refuse() { note "$1; nothing done"; exit 1; }
  [ -d "$dir" ] || refuse "no hand-over to take back"
  read -r from hpid _ ns <"$dir/owner" 2>/dev/null || refuse "$dir/owner is missing; the hand-over is starting or ending"
  [ "$from" = "$me" ] || [ "$asked" = --owner-asked ] || refuse "this session did not hand the run over"
  unchanged() {
    [ ! -e "$stop" ] || refuse "run is stopped"
    grep -qxF "Lead: claude $from" "$record" || grep -qxF "Lead: claude $me" "$record" || refuse "the record's lead changed"
    [ "$asked" = --owner-asked ] || grep -qx "State: active" "$record" || refuse "the run is not active"
  }
  unchanged
  [ -n "${ns:-}" ] && [ "$ns" != unreadable ] && [ "$ns" = "$(pid_ns)" ] || refuse "not in the PID namespace of the hand-over, or it cannot be read"
  thread=$(sed -n 's/^thread //p' "$dir/info" 2>/dev/null | head -1)
  pid=$(sed -n 's/^pid //p' "$dir/info" 2>/dev/null | head -1)
  # Fail closed: a process list that cannot be read proves nothing is gone.
  # COLUMNS is cleared so procps does not cut the command lines.
  procs=$(COLUMNS= ps -A -o pid= -o stat= -o args= 2>/dev/null) && [ -n "$procs" ] || refuse "cannot list processes"
  procs=$(printf '%s\n' "$procs" | awk '$2 !~ /^Z/')
  running() { [ -n "$1" ] && printf '%s\n' "$procs" |
    awk -v p="$1" '$1 == p && /handover\.sh|codex/ { f = 1 } END { exit !f }'; }
  # The hand-over script writes the thread before it starts Codex and the pid
  # right after, and while it runs (transfer, launch check) nothing is decided.
  ! running "$hpid" || refuse "the hand-over is still starting"
  ! running "$pid" || refuse "Codex (pid $pid) is still running"
  if [ -n "$thread" ] && printf '%s\n' "$procs" | T=$thread awk 'index($0, ENVIRON["T"]) { f = 1 } END { exit !f }'; then
    refuse "a process for thread $thread is still running"
  fi
  # Re-read after the process check: an ended Codex can no longer change these.
  unchanged
  returned="${record%.md}.handover-returned-$(date +%Y%m%d%H%M%S)-$$"
  [ ! -e "$returned" ] || refuse "$returned exists"
  mv "$dir" "$returned" 2>/dev/null || refuse "another session took the hand-over first"
  [ ! -e "$stop" ] || { note "run stopped as the lead was returned; $returned kept; do nothing on the run"; exit 1; }
  note "Codex is gone; lead returned. Its log: $returned/codex.log"
  echo retaken
  exit 0
fi

fields=$(node -e '
  let s = ""; process.stdin.on("data", d => s += d).on("end", () => {
    let j = {}; try { j = JSON.parse(s); } catch {}
    for (const k of ["session_id", "transcript_path", "cwd", "error"])
      console.log(String(j[k] ?? "").replace(/[\r\n]/g, " "));
  });') || { note "cannot read the hook input"; exit 0; }
{ IFS= read -r sid; IFS= read -r transcript; IFS= read -r cwd; IFS= read -r error; } <<<"$fields"

case "$error" in
  rate_limit|billing_error|server_error|authentication_failed|model_not_found|oauth_org_not_allowed|account_on_hold|cloud_credential_error) ;;
  *) note "error '$error' is not a provider or account failure; nothing done"; exit 0 ;;
esac
[ -n "$sid" ] && [ -n "$transcript" ] && [ -d "$cwd" ] || { note "incomplete hook input"; exit 0; }

common=$(git -C "$cwd" rev-parse --path-format=absolute --git-common-dir 2>/dev/null) ||
  { note "not in a Git repository; nothing done"; exit 0; }

record=""
count=0
for f in "$(dirname "$common")"/.factory/sessions/*.md; do
  [ -f "$f" ] && grep -qxF "Lead: claude $sid" "$f" && grep -qx "State: active" "$f" || continue
  record=$f
  count=$((count + 1))
done
[ "$count" -eq 1 ] || { note "no single active record led by this session; nothing done"; exit 0; }

stop="${record%.md}.stop"
dir="${record%.md}.handover"
# The owner ruled Codex out for this run: nothing of it goes there.
! grep -qx "Hand-over: off" "$record" || { note "hand-over is off for this run; nothing done"; exit 0; }
[ ! -e "$stop" ] || { note "run is stopped; nothing done"; exit 0; }
mkdir "$dir" 2>/dev/null || { note "$dir exists; nothing done"; exit 0; }
# The owner may remove the directory and a later failure create a new one, so
# everything written or removed below first checks it is still this process's.
token="$sid $$ $RANDOM $(pid_ns)"
printf '%s\n' "$token" >"$dir/owner" || { rm -f "$dir/owner"; rmdir "$dir"; note "cannot write $dir/owner"; exit 0; }
owns() { [ "$(cat "$dir/owner" 2>/dev/null)" = "$token" ]; }
give_up() {
  if owns; then rm -f "$dir/info" "$dir/owner" "$dir/codex.log"
    if rmdir "$dir"; then note "$1; $dir removed"; else note "$1; remove $dir by hand"; fi
  else note "$1; $dir now belongs to another hand-over and is left alone"; fi
  exit 0
}
# The owner may have resumed or reassigned the run since it was read.
still_mine() { grep -qxF "Lead: claude $sid" "$record" && grep -qx "State: active" "$record"; }
still_mine || give_up "the lead or state changed"

companion=${FACTORY_CODEX_COMPANION:-}
if [ -z "$companion" ]; then
  for c in "$HOME"/.claude/plugins/cache/openai-codex/codex/*/scripts/codex-companion.mjs; do
    [ -f "$c" ] && companion=$c
  done
fi
command -v codex >/dev/null 2>&1 || give_up "codex is not installed"
[ -n "$companion" ] && [ -f "$companion" ] || give_up "the Codex plugin (codex-companion.mjs) was not found"

out=$(node "$companion" transfer --cwd "$cwd" --source "$transcript" --json 2>&1) ||
  give_up "transfer failed: $(printf '%s' "$out" | tr '\n' ' ' | cut -c1-300)"
thread=$(printf '%s' "$out" | node -e '
  let s = ""; process.stdin.on("data", d => s += d).on("end", () => {
    try { console.log(JSON.parse(s).threadId || ""); } catch { console.log(""); }
  });')
case "$thread" in
  ""|*[!A-Za-z0-9._-]*) give_up "transfer gave no thread id" ;;
esac
[ ! -e "$stop" ] || give_up "run stopped during the transfer"

log="$dir/codex.log"
printf 'thread %s\nfrom claude %s after %s, %s\n' "$thread" "$sid" "$error" "$(date)" >"$dir/info" ||
  give_up "cannot write $dir/info"
prompt="\$factory-run Continue this Factory run as its lead. You are Codex thread $thread. The Claude lead (session $sid) stopped on $error; this thread holds its conversation. The session record is $record. Follow the skill's resume rules."
cd "$cwd" || give_up "cannot enter $cwd"
[ ! -e "$stop" ] || give_up "run stopped before Codex started"
still_mine || give_up "the lead or state changed during the transfer"
nohup codex exec --approve-for-me -c sandbox_workspace_write.network_access=true \
  resume "$thread" "$prompt" </dev/null >>"$log" 2>&1 &
codex_pid=$!
# Recorded at once, so a stop issued from now on can find the process.
if owns && ! printf 'pid %s\nlog %s\n' "$codex_pid" "$log" >>"$dir/info"; then
  kill "$codex_pid" 2>/dev/null
  give_up "cannot record the Codex pid in $dir/info; process $codex_pid ended"
fi
# A launch that dies at once is not a hand-over: give the lead back.
sleep 5
if ! kill -0 "$codex_pid" 2>/dev/null && ! wait "$codex_pid"; then
  owns || give_up "Codex did not start"
  # One rename releases the lead and keeps the log.
  failed="${record%.md}.handover-failed-$codex_pid"
  mv "$dir" "$failed" || give_up "Codex did not start and its log could not be kept"
  [ -e "$dir" ] || note "Codex did not start; see $failed/codex.log"
  exit 0
fi
if [ -e "$stop" ]; then
  kill "$codex_pid" 2>/dev/null
  give_up "run stopped while Codex was starting; process $codex_pid ended"
fi
owns || { note "$dir was returned or replaced while Codex was starting"; kill "$codex_pid" 2>/dev/null; exit 0; }
note "Codex thread $thread now leads (pid $codex_pid)"
exit 0
