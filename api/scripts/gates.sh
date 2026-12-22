#!/usr/bin/env bash
# Run the five quality gates at the same time; integration tests (real model) run separately.
set -u
cd "$(dirname "$0")/.."
run() { local name=$1; shift; if out=$("$@" 2>&1); then echo "PASS $name"; else echo "FAIL $name"; echo "$out" | tail -20; return 1; fi; }
run ruff uv run ruff check src tests scripts & a=$!
run format uv run ruff format --check src tests scripts & b=$!
run mypy uv run mypy src & c=$!
run imports uv run lint-imports & d=$!
run tests uv run pytest -q -m "not integration" & e=$!
status=0
for pid in $a $b $c $d $e; do wait "$pid" || status=1; done
exit $status
