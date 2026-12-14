#!/usr/bin/env bash
# Self-contained test of scripts/handover.sh. A stub `codex` on PATH and a fake
# Codex plugin companion (run by the real node) stand in for Codex; HOME and the
# project are temporary. Nothing real is transferred or resumed.
#
#   tests/handover.test.sh
set -uo pipefail
export GIT_AUTHOR_NAME=t GIT_AUTHOR_EMAIL=t@example.invalid GIT_COMMITTER_NAME=t GIT_COMMITTER_EMAIL=t@example.invalid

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
if (process.env.STUB_STOP_DURING) fs.writeFileSync(process.env.STUB_STOP_DURING, "");
if (process.env.STUB_TRANSFER_FAIL) { console.error("Codex app-server not available"); process.exit(1); }
console.log(JSON.stringify({ threadId: "$thread", resumeCommand: "codex resume $thread" }, null, 2));
EOF
  proj="$case_dir/project"
  git init -q "$proj"
  git -C "$proj" commit -q --allow-empty -m init
  git -C "$proj" worktree add -q "$case_dir/task-worktree" -b task
  mkdir -p "$proj/.factory/sessions"
  record="$proj/.factory/sessions/2026-12-14-1000-demo.md"
  stopfile="$proj/.factory/sessions/2026-12-14-1000-demo.stop"
  hdir="$proj/.factory/sessions/2026-12-14-1000-demo.handover"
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
wait_codex() { for _ in 1 2 3 4 5 6 7 8 9 10; do [ -e "$STUB_DIR/codex.args" ] && break; sleep 0.5; done; }

new_case stopped
write_record "claude $sid" stopped
run_hook rate_limit
no_op "stopped run"

new_case excluded
write_record "claude $sid" active
printf 'Hand-over: off\n' >>"$record"; cp "$record" "$record.before"
run_hook rate_limit
no_op "owner excluded Codex"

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

new_case stop-file
write_record "claude $sid" active
: >"$stopfile"
run_hook rate_limit
no_op "stop file present"
check "stop file present: no hand-over directory" '[ ! -e "$hdir" ]'

new_case taken
write_record "claude $sid" active
mkdir "$hdir"
run_hook rate_limit
no_op "hand-over directory already exists"
check "hand-over directory already exists: left alone and empty" '[ -d "$hdir" ] && [ -z "$(ls -A "$hdir")" ]'

new_case transfer-fails
write_record "claude $sid" active
STUB_TRANSFER_FAIL=1 run_hook server_error
check "transfer failure: exits 0" '[ "$(cat "$case_dir/exit")" = 0 ]'
check "transfer failure: record unchanged" 'cmp -s "$record" "$record.before"'
check "transfer failure: hand-over directory removed" '[ ! -e "$hdir" ]'
check "transfer failure: codex never called" '[ ! -e "$STUB_DIR/codex.args" ]'

new_case stopped-during-transfer
write_record "claude $sid" active
STUB_STOP_DURING="$stopfile" run_hook rate_limit
check "stop during transfer: codex never started" '[ ! -e "$STUB_DIR/codex.args" ]'
check "stop during transfer: hand-over directory removed" '[ ! -e "$hdir" ]'
check "stop during transfer: record unchanged" 'cmp -s "$record" "$record.before"'

new_case success
write_record "claude $sid" active
run_hook model_not_found
wait_codex
check "success: exits 0" '[ "$(cat "$case_dir/exit")" = 0 ]'
check "success: record never edited" 'cmp -s "$record" "$record.before"'
check "success: transfer given the transcript and cwd" \
  'printf "transfer\n--cwd\n%s\n--source\n%s\n--json\n" "$case_dir/task-worktree" "$transcript" | cmp -s - "$STUB_DIR/companion.args"'
check "success: directory names thread, pid and log" \
  'grep -qx "thread $thread" "$hdir/info" && grep -q "^pid [0-9][0-9]*$" "$hdir/info" && grep -qx "log $hdir/codex.log" "$hdir/info"'
expected="exec
--approve-for-me
-c
sandbox_workspace_write.network_access=true
resume
$thread"
check "success: codex argv is exec --approve-for-me -c network resume <thread>" \
  '[ "$(head -6 "$STUB_DIR/codex.args")" = "$expected" ]'
check "success: prompt invokes factory-run, names the thread and the record" \
  'p=$(tail -n +7 "$STUB_DIR/codex.args"); case "$p" in "\$factory-run Continue this Factory run as its lead. You are Codex thread $thread."*"$record"*) true ;; *) false ;; esac'
check "success: no -s and no danger-full-access" \
  '! grep -qx -- "-s" "$STUB_DIR/codex.args" && ! grep -q "danger" "$STUB_DIR/codex.args"'

# A second failure in the same Claude session does nothing: the directory exists.
rm -f "$STUB_DIR/companion.args" "$STUB_DIR/codex.args"
run_hook rate_limit
no_op "second failure after hand-over"

printf '#!/usr/bin/env bash\nexit 1\n' >"$bin.failing"
new_case codex-dies-at-launch
write_record "claude $sid" active
cp "$bin.failing" "$bin/codex"; chmod +x "$bin/codex"
run_hook rate_limit
check "codex dies at launch: hand-over directory removed" '[ ! -e "$hdir" ]'
check "codex dies at launch: record unchanged" 'cmp -s "$record" "$record.before"'
check "codex dies at launch: failure log kept" 'ls "${record%.md}".handover-failed-*/codex.log >/dev/null 2>&1'

new_case stopped-while-codex-starts
write_record "claude $sid" active
printf '#!/usr/bin/env bash\ntouch "%s"\necho $$ >"%s/stub.pid"; exec sleep 60\n' "$stopfile" "$STUB_DIR" >"$bin/codex"; chmod +x "$bin/codex"
run_hook rate_limit
check "stop while starting: hand-over directory removed" '[ ! -e "$hdir" ]'
check "stop while starting: no codex left running" '! kill -0 "$(cat "$STUB_DIR/stub.pid")" 2>/dev/null'

new_case replaced-while-codex-starts
write_record "claude $sid" active
printf '#!/usr/bin/env bash\nrm -rf "%s"; mkdir "%s"; echo other >"%s/owner"; echo keep >"%s/info"\nexit 1\n' "$hdir" "$hdir" "$hdir" "$hdir" >"$bin/codex"; chmod +x "$bin/codex"
run_hook rate_limit
check "replaced while starting: newer hand-over left alone" '[ "$(cat "$hdir/owner")" = other ] && [ "$(cat "$hdir/info")" = keep ]'

# --- retake: the Claude session takes the lead back once Codex has ended ---
retake() { # session id, extra args...
  PATH="$bin:$PATH" bash "$script" retake "$record" "$@" >"$case_dir/retake.out" 2>"$case_dir/retake.err"
  echo $? >"$case_dir/retake.exit"
}
retaken() { [ "$(cat "$case_dir/retake.exit")" = 0 ] && [ "$(cat "$case_dir/retake.out")" = retaken ]; }
refused() { [ "$(cat "$case_dir/retake.exit")" = 1 ] && [ ! -s "$case_dir/retake.out" ]; }
dead_pid() { sh -c 'echo $$' ; }
ns() { if [ -e /proc/self/ns/pid ]; then readlink /proc/self/ns/pid; else echo -; fi; }
fake_handover() { # owner session, script pid, codex pid
  mkdir "$hdir"
  printf '%s %s 123 %s\n' "$1" "$2" "$(ns)" >"$hdir/owner"
  printf 'thread %s\nfrom claude %s after rate_limit, now\npid %s\nlog %s\n' "$thread" "$1" "$3" "$hdir/codex.log" >"$hdir/info"
  : >"$hdir/codex.log"
}

new_case codex-dies-later
write_record "claude $sid" active
printf '#!/usr/bin/env bash\nprintf "%%s\\n" "$@" >"$STUB_DIR/codex.args"\nsleep 8\nexit 1\n' >"$bin/codex"; chmod +x "$bin/codex"
run_hook rate_limit
check "codex dies later: still led by Codex after the launch check" '[ -d "$hdir" ] && grep -q "^pid " "$hdir/info"'
retake "$sid"
check "codex dies later: no retake while Codex runs" 'refused && [ -d "$hdir" ]'
for _ in $(seq 1 30); do kill -0 "$(sed -n "s/^pid //p" "$hdir/info")" 2>/dev/null || break; sleep 0.5; done
retake "$sid"
check "codex dies later: retaken once Codex is gone" 'retaken && [ ! -e "$hdir" ]'
check "codex dies later: Codex log kept" 'ls "${record%.md}".handover-returned-*/codex.log >/dev/null 2>&1'
check "codex dies later: record never edited" 'cmp -s "$record" "$record.before"'
retake "$sid"
check "codex dies later: a second retake does nothing" 'refused'

new_case retake-stopped
write_record "claude $sid" active
fake_handover "$sid" "$(dead_pid)" "$(dead_pid)"
: >"$stopfile"
retake "$sid"
check "retake with stop file: refused, directory kept" 'refused && [ -d "$hdir" ]'
retake "$sid" --owner-asked
check "retake with stop file: refused even when the owner asked" 'refused && [ -d "$hdir" ]'

new_case retake-complete
write_record "claude $sid" complete
fake_handover "$sid" "$(dead_pid)" "$(dead_pid)"
retake "$sid"
check "Codex finished the run: nothing taken back" 'refused && [ -d "$hdir" ]'

new_case retake-other-session
write_record "claude $sid" active
fake_handover "$sid" "$(dead_pid)" "$(dead_pid)"
retake 99999999-0000-0000-0000-000000000000
check "another session: refused" 'refused && [ -d "$hdir" ]'
retake 99999999-0000-0000-0000-000000000000 --owner-asked
check "another session the owner resumed: retaken" 'retaken && [ ! -e "$hdir" ]'

new_case retake-owner-wrote-lead-first
write_record "claude 99999999-0000-0000-0000-000000000000" active
fake_handover "$sid" "$(dead_pid)" "$(dead_pid)"
retake "$sid"
check "resumed session wrote its lead first: the old session is refused" 'refused && [ -d "$hdir" ]'
retake 99999999-0000-0000-0000-000000000000 --owner-asked
check "resumed session wrote its lead first: it retakes" 'retaken && [ ! -e "$hdir" ]'

new_case retake-other-namespace
write_record "claude $sid" active
fake_handover "$sid" "$(dead_pid)" "$(dead_pid)"
printf '%s 1 123 pid:[1]\n' "$sid" >"$hdir/owner"
retake "$sid"
check "different or unrecorded PID namespace: refused" 'refused && [ -d "$hdir" ]'
printf '%s 1 123\n' "$sid" >"$hdir/owner"
retake "$sid"
check "owner without a namespace: refused" 'refused && [ -d "$hdir" ]'

new_case retake-reused-pid
write_record "claude $sid" active
sleep 30 & live=$!
fake_handover "$sid" "$live" "$live"
retake "$sid"
check "recorded pids reused by an unrelated process: retaken" 'retaken'
kill "$live" 2>/dev/null; wait "$live" 2>/dev/null

new_case retake-lead-changed
write_record "codex $thread" active
fake_handover "$sid" "$(dead_pid)" "$(dead_pid)"
retake "$sid"
check "record names another lead: refused" 'refused && [ -d "$hdir" ]'

new_case retake-codex-alive
write_record "claude $sid" active
bash -c 'sleep 30; :' codex & live=$!
fake_handover "$sid" "$(dead_pid)" "$live"
retake "$sid"
check "recorded Codex pid alive: refused" 'refused && [ -d "$hdir" ]'
kill "$live" 2>/dev/null; wait "$live" 2>/dev/null

new_case retake-script-running
write_record "claude $sid" active
bash -c 'sleep 30; :' handover.sh & live=$!
mkdir "$hdir"; printf '%s %s 123 %s\n' "$sid" "$live" "$(ns)" >"$hdir/owner"
retake "$sid"
check "hand-over still starting (no pid yet): refused" 'refused && [ -d "$hdir" ]'
kill "$live" 2>/dev/null; wait "$live" 2>/dev/null
retake "$sid"
check "hand-over script died before launching Codex: retaken" 'retaken'

new_case retake-orphan-thread
write_record "claude $sid" active
bash -c 'sleep 30; : "$1"' orphan "resume-$thread" & live=$!
fake_handover "$sid" "$(dead_pid)" "$(dead_pid)"
retake "$sid"
check "recorded pid gone but a process for the thread runs: refused" 'refused && [ -d "$hdir" ]'
kill "$live" 2>/dev/null; wait "$live" 2>/dev/null

new_case retake-no-process-list
write_record "claude $sid" active
fake_handover "$sid" "$(dead_pid)" "$(dead_pid)"
mkdir -p "$case_dir/nops"; printf '#!/bin/sh\nexit 1\n' >"$case_dir/nops/ps"; chmod +x "$case_dir/nops/ps"
PATH="$case_dir/nops:$bin:$PATH" bash "$script" retake "$record" "$sid" >"$case_dir/retake.out" 2>"$case_dir/retake.err"; echo $? >"$case_dir/retake.exit"
check "process list unreadable: refused" 'refused && [ -d "$hdir" ]'

new_case retake-concurrent
write_record "claude $sid" active
fake_handover "$sid" "$(dead_pid)" "$(dead_pid)"
for i in 1 2 3 4 5 6; do
  (PATH="$bin:$PATH" bash "$script" retake "$record" 99999999-0000-0000-0000-00000000000$i --owner-asked 2>/dev/null >"$case_dir/r$i") &
done
wait
check "six concurrent retakes: exactly one wins" '[ "$(cat "$case_dir"/r? | grep -cx retaken)" = 1 ] && [ "$(ls -d "${record%.md}".handover-returned-* | wc -l | tr -d " ")" = 1 ]'

if [ "$fails" -eq 0 ]; then echo "all passed"; else echo "$fails failed"; exit 1; fi
