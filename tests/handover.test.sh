#!/usr/bin/env bash
# Self-contained test of scripts/handover.sh. A stub `codex` on PATH and a fake
# Codex plugin companion (run by the real node) stand in for Codex; HOME and the
# project are temporary. Nothing real is transferred or resumed.
#
#   tests/handover.test.sh
set -uo pipefail

here=$(cd "$(dirname "$0")/.." && pwd -P)
script="$here/scripts/handover.sh"
tmp=$(mktemp -d "${TMPDIR:-/tmp}/handover test.XXXXXX") || { echo "mktemp failed" >&2; exit 1; }
root=$(cd "$tmp" && pwd -P) || { echo "cannot enter $tmp" >&2; exit 1; }
trap '[ -n "${KEEP:-}" ] || rm -rf "$root"' EXIT
fails=0
ok() { printf 'ok   %s\n' "$1"; }
bad() { printf 'FAIL %s\n' "$1"; fails=$((fails + 1)); }
check() { if eval "$2"; then ok "$1"; else bad "$1"; fi; }

sid=11111111-2222-3333-4444-555555555555
thread=019d0000-aaaa-bbbb-cccc-000000000001

# Stubs: codex records its argv (one per line) and exits.
bin="$root/bin"
mkdir -p "$bin"
cat >"$bin/codex" <<'EOF'
#!/usr/bin/env bash
printf '%s\n' "$@" >"$STUB_DIR/codex.args"
EOF
chmod +x "$bin/codex"

new_case() {
  case_dir="$root/$1"
  export HOME="$case_dir/home" STUB_DIR="$case_dir/stub"
  mkdir -p "$HOME" "$STUB_DIR"
  companion="$HOME/.claude/plugins/cache/openai-codex/codex/1.0.6/scripts/codex-companion.mjs"
  mkdir -p "$(dirname "$companion")"
  cat >"$companion" <<EOF
import fs from "node:fs";
fs.writeFileSync(process.env.STUB_DIR + "/companion.args", process.argv.slice(2).join("\n") + "\n");
if (process.env.STUB_STOP_DURING) {
  const r = process.env.STUB_STOP_DURING;
  fs.writeFileSync(r, fs.readFileSync(r, "utf8").replace("State: active", "State: stopped"));
}
if (process.env.STUB_TRANSFER_FAIL) { console.error("Codex app-server not available"); process.exit(1); }
console.log(JSON.stringify({ threadId: "$thread", resumeCommand: "codex resume $thread" }, null, 2));
EOF
  proj="$case_dir/project"
  git init -q "$proj"
  git -C "$proj" commit -q --allow-empty -m init
  git -C "$proj" worktree add -q "$case_dir/task-worktree" -b task
  mkdir -p "$proj/.factory/sessions"
  record="$proj/.factory/sessions/2026-12-14-1000-demo.md"
  transcript="$HOME/.claude/projects/p/$sid.jsonl"
  mkdir -p "$(dirname "$transcript")"
  : >"$transcript"
}

write_record() { # lead, state
  printf '# Demo run\n\nLead: %s\nState: %s\n\nObjective: demo\n' "$1" "$2" >"$record"
  cp "$record" "$record.before"
}

run_hook() { # error
  printf '{"session_id":"%s","transcript_path":"%s","cwd":"%s","hook_event_name":"StopFailure","error":"%s"}' \
    "$sid" "$transcript" "$case_dir/task-worktree" "$1" |
    PATH="$bin:$PATH" bash "$script" 2>"$case_dir/stderr"
  echo $? >"$case_dir/exit"
}

no_op() { # name
  check "$1: exits 0" '[ "$(cat "$case_dir/exit")" = 0 ]'
  check "$1: record unchanged" 'cmp -s "$record" "$record.before"'
  check "$1: neither stub called" '[ ! -e "$STUB_DIR/companion.args" ] && [ ! -e "$STUB_DIR/codex.args" ]'
}

new_case stopped
write_record "claude $sid" stopped
run_hook rate_limit
no_op "stopped run"

new_case not-lead
write_record "codex $thread" active
run_hook rate_limit
no_op "not the recorded lead"

new_case other-session
write_record "claude 99999999-0000-0000-0000-000000000000" active
run_hook rate_limit
no_op "another Claude session is lead"

new_case no-run
run_hook billing_error
check "no record: exits 0" '[ "$(cat "$case_dir/exit")" = 0 ]'
check "no record: neither stub called" '[ ! -e "$STUB_DIR/companion.args" ] && [ ! -e "$STUB_DIR/codex.args" ]'

new_case other-error
write_record "claude $sid" active
run_hook max_output_tokens
no_op "error that is not a provider failure"

new_case locked
write_record "claude $sid" active
mkdir "$record.lock"
run_hook rate_limit
no_op "another attempt holds the lock"
check "another attempt holds the lock: its lock is left alone" '[ -d "$record.lock" ]'

new_case stopped-during-transfer
write_record "claude $sid" active
STUB_STOP_DURING="$record" run_hook rate_limit
check "stop during transfer: exits 0" '[ "$(cat "$case_dir/exit")" = 0 ]'
check "stop during transfer: codex never started" '[ ! -e "$STUB_DIR/codex.args" ]'
check "stop during transfer: stays stopped, no roll-back or take-over" \
  'grep -qx "State: stopped" "$record" && grep -q "^Lead: pending take-over by codex from claude $sid" "$record"'
check "stop during transfer: noted as abandoned" 'grep -q "^Handover abandoned: " "$record"'
check "stop during transfer: lock released" '[ ! -e "$record.lock" ]'

new_case history-and-model-error
write_record "claude $sid" active
printf 'Handover failed: earlier, Claude stopped on rate_limit: transfer failed. Lead restored to claude %s.\n' "$sid" >>"$record"
run_hook model_not_found
for _ in 1 2 3 4 5 6 7 8 9 10; do [ -e "$STUB_DIR/codex.args" ] && break; sleep 0.5; done
check "earlier failure kept and does not block; model_not_found handled" \
  '[ -e "$STUB_DIR/codex.args" ] && grep -q "^Handover failed: earlier" "$record" && grep -qxF "Lead: codex $thread" "$record"'

new_case transfer-fails
write_record "claude $sid" active
export STUB_TRANSFER_FAIL=1
run_hook server_error
unset STUB_TRANSFER_FAIL
check "transfer failure: exits 0" '[ "$(cat "$case_dir/exit")" = 0 ]'
check "transfer failure: lead restored" 'grep -qxF "Lead: claude $sid" "$record" && [ "$(grep -c "^Lead: " "$record")" = 1 ]'
check "transfer failure: state untouched" 'grep -qx "State: active" "$record"'
check "transfer failure: failure noted" 'grep -q "^Handover failed: .*server_error.*Lead restored" "$record"'
check "transfer failure: codex never called" '[ ! -e "$STUB_DIR/codex.args" ]'
check "transfer failure: lock released" '[ ! -e "$record.lock" ]'

new_case success
write_record "claude $sid" active
run_hook rate_limit
for _ in 1 2 3 4 5 6 7 8 9 10; do [ -e "$STUB_DIR/codex.args" ] && break; sleep 0.5; done
check "success: exits 0" '[ "$(cat "$case_dir/exit")" = 0 ]'
check "success: transfer given the transcript and cwd" \
  'printf "transfer\n--cwd\n%s\n--source\n%s\n--json\n" "$case_dir/task-worktree" "$transcript" | cmp -s - "$STUB_DIR/companion.args"'
check "success: Codex is the recorded lead" 'grep -qxF "Lead: codex $thread" "$record" && [ "$(grep -c "^Lead: " "$record")" = 1 ]'
check "success: hand-over noted with pid and log" 'grep -q "^Handover: .*rate_limit.*thread $thread is lead, pid [0-9][0-9]*, log .*codex.log. Handed over from claude $sid" "$record"'
expected="exec
--approve-for-me
-c
sandbox_workspace_write.network_access=true
resume
$thread"
check "success: codex argv is exec --approve-for-me -c network resume <thread>" \
  '[ "$(head -6 "$STUB_DIR/codex.args")" = "$expected" ]'
check "success: prompt invokes factory-run with the record" \
  'p=$(tail -n +7 "$STUB_DIR/codex.args"); case "$p" in "\$factory-run Continue this Factory run as its lead"*"$record"*) true ;; *) false ;; esac'
check "success: lock released" '[ ! -e "$record.lock" ]'
check "success: no -s and no danger-full-access" \
  '! grep -qx -- "-s" "$STUB_DIR/codex.args" && ! grep -q "danger" "$STUB_DIR/codex.args"'

# A second failure in the same Claude session does nothing: Codex is now lead.
rm -f "$STUB_DIR/companion.args" "$STUB_DIR/codex.args"
cp "$record" "$record.before"
run_hook rate_limit
no_op "second failure after hand-over"

if [ "$fails" -eq 0 ]; then echo "all passed"; else echo "$fails failed"; exit 1; fi
