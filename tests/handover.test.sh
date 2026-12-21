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
if (process.env.STUB_PENDING_DURING) fs.appendFileSync(process.env.STUB_PENDING_DURING, "Stop pending: id=new\n");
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
wait_stub_exit() {
  local pid
  pid=$(cat "$STUB_DIR/stub.pid") || return 1
  for _ in 1 2 3 4 5 6 7 8 9 10; do
    kill -0 "$pid" 2>/dev/null || return 0
    sleep 0.2
  done
  return 1
}

new_case stopped
write_record "claude $sid" stopped
run_hook rate_limit
no_op "stopped run"

new_case excluded
write_record "claude $sid" active
printf 'hand-over:  OFF (owner ruled out Codex)\n' >>"$record"; cp "$record" "$record.before"
run_hook rate_limit
no_op "owner excluded Codex"

new_case excluded-earlier-run
write_record "claude $sid" active
printf '# Earlier\n\nLead: claude %s\nState: complete\nHand-over: off\n' "$sid" >"${record%/*}/earlier.md"
run_hook rate_limit
no_op "an earlier run of this conversation excluded Codex"

new_case excluded-then-reassigned
write_record "claude $sid" active
printf '# Earlier\n\nLead: claude someone-else\nState: complete\nHand-over: off\nConversation: %s\n' "$sid" >"${record%/*}/earlier.md"
run_hook rate_limit
no_op "an excluded run this conversation worked on, now led by another session"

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

new_case lifting
write_record "claude $sid" active
: >"$stopfile.lifting-other"
run_hook rate_limit
no_op "resume still lifting the stop"

new_case pending
write_record "claude $sid" active
printf 'Stop pending: id=a\nStop pending: id=b\nStop confirmed: id=b\nStop confirmed: id=ab\n' >>"$record"
cp "$record" "$record.before"
run_hook rate_limit
no_op "unmatched intent before marker, despite other confirmations"

new_case confirmation-before-intent
write_record "claude $sid" active
printf 'Stop confirmed: id=a\nStop pending: id=a\n' >>"$record"
cp "$record" "$record.before"
run_hook rate_limit
no_op "earlier identical confirmation cannot clear a later intent"

for header in 'State: stopped' 'Lead: claude someone-else'; do
  new_case "conflicting-${header%%:*}"
  printf '%s\nLead: claude %s\nState: active\n' "$header" "$sid" >"$record"
  cp "$record" "$record.before"
  run_hook rate_limit
  no_op "conflicting header: $header"
done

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

new_case pending-during-transfer
write_record "claude $sid" active
STUB_PENDING_DURING="$record" run_hook rate_limit
check "intent during transfer prevents launch before marker" \
  'grep -qx "Stop pending: id=new" "$record" && [ ! -e "$STUB_DIR/codex.args" ] && [ ! -e "$hdir" ]'

new_case success
printf 'Lead: claude %s\n#tate: stopped\nStop pending: id=old\nStop confirmed: id=old\nState: active\n' "$sid" >"$record"
cp "$record" "$record.before"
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
printf '#!/usr/bin/env bash\necho $$ >"%s/stub.pid"; echo "startup output"; touch "%s"; exec sleep 20\n' "$STUB_DIR" "$stopfile" >"$bin/codex"; chmod +x "$bin/codex"
run_hook rate_limit
check "stop while starting: thread, pid and log kept" 'grep -qx "thread $thread" "$hdir/info" && grep -qx "pid $(cat "$STUB_DIR/stub.pid")" "$hdir/info" && grep -qx "startup output" "$hdir/codex.log"'
check "stop while starting: no codex left running" 'wait_stub_exit'

cat >"$bin/codex" <<'EOF'
#!/usr/bin/env node
const fs = require('node:fs');
const dir = process.env.STUB_DIR;
process.on('SIGTERM', () => fs.writeFileSync(dir + '/term', ''));
setInterval(() => { if (fs.existsSync(dir + '/release')) process.exit(0); }, 100);
setTimeout(() => process.exit(1), 20000);
console.log('startup output');
fs.writeFileSync(dir + '/stub.pid', String(process.pid));
if (process.env.STUB_PENDING_AT_START) fs.appendFileSync(process.env.STUB_PENDING_AT_START, 'Stop pending: id=launch\n');
else fs.writeFileSync(process.env.STUB_STOP_AT_START, '');
EOF
chmod +x "$bin/codex"
for control in marker pending; do
  new_case "codex-does-not-exit-on-term-$control"
  write_record "claude $sid" active
  if [ "$control" = pending ]; then STUB_PENDING_AT_START="$record" run_hook rate_limit
  else STUB_STOP_AT_START="$stopfile" run_hook rate_limit; fi
  check "$control while starting with TERM ignored: child received TERM and is still alive" \
    'for _ in 1 2 3 4 5 6 7 8 9 10; do [ ! -f "$STUB_DIR/term" ] || break; sleep 0.1; done; [ -f "$STUB_DIR/term" ] && kill -0 "$(cat "$STUB_DIR/stub.pid")" 2>/dev/null'
  check "$control while starting with TERM ignored: identity and log retained; cessation pending" \
    'grep -qx "thread $thread" "$hdir/info" && grep -qx "pid $(cat "$STUB_DIR/stub.pid")" "$hdir/info" && grep -qx "startup output" "$hdir/codex.log" && grep -q "verification pending.*descendants" "$case_dir/stderr"'
  : >"$STUB_DIR/release"
  check "TERM fixture released: no codex left running" 'wait_stub_exit'
done

new_case replaced-while-codex-starts
write_record "claude $sid" active
printf '#!/usr/bin/env bash\nrm -rf "%s"; mkdir "%s"; echo other >"%s/owner"; echo keep >"%s/info"\nexit 1\n' "$hdir" "$hdir" "$hdir" "$hdir" >"$bin/codex"; chmod +x "$bin/codex"
run_hook rate_limit
check "replaced while starting: newer hand-over left alone" '[ "$(cat "$hdir/owner")" = other ] && [ "$(cat "$hdir/info")" = keep ]'

# ASTF-262: losing the directory does not release the hook's own child.
new_case stopped-and-replaced-while-codex-starts
write_record "claude $sid" active
replacement="$case_dir/replacement"
mkdir "$replacement"
printf 'other\n' >"$replacement/owner"
printf 'keep info\n' >"$replacement/info"
printf 'keep log\n' >"$replacement/codex.log"
printf '#!/usr/bin/env bash\necho $$ >"%s/stub.pid"\nmv "%s" "%s/original" && cp -R "%s" "%s" && touch "%s" || exit 1\nexec sleep 15\n' \
  "$STUB_DIR" "$hdir" "$case_dir" "$replacement" "$hdir" "$stopfile" >"$bin/codex"
chmod +x "$bin/codex"
run_hook rate_limit
check "stop with replacement: replacement directory and stop marker kept" '[ -f "$stopfile" ] && diff -r "$replacement" "$hdir"'
check "stop with replacement: original child exited" 'wait_stub_exit'

if [ "$fails" -eq 0 ]; then echo "all passed"; else echo "$fails failed"; exit 1; fi
