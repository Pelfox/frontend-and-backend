#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
LOG_DIR="$(mktemp -d)"

API_PID=""
WORKER_1_PID=""
WORKER_2_PID=""

cleanup() {
	local exit_code=$?

	echo
	echo "==> Cleaning up background processes"
	for pid in "$API_PID" "$WORKER_1_PID" "$WORKER_2_PID"; do
		if [[ -n "$pid" ]] && kill -0 "$pid" 2>/dev/null; then
			kill "$pid" 2>/dev/null || true
			wait "$pid" 2>/dev/null || true
		fi
	done

	if [[ $exit_code -ne 0 ]]; then
		echo
		echo "==> Test failed. Logs are in: $LOG_DIR"
		for file in "$LOG_DIR"/*.log; do
			[[ -f "$file" ]] || continue
			echo
			echo "--- $file ---"
			tail -n 80 "$file"
		done
	else
		rm -rf "$LOG_DIR"
	fi
}

trap cleanup EXIT

wait_for_http() {
	local url="$1"
	local attempts="${2:-30}"

	for _ in $(seq 1 "$attempts"); do
		if curl -fsS "$url" >/dev/null 2>&1; then
			return 0
		fi

		sleep 1
	done

	echo "Timed out waiting for $url" >&2
	return 1
}

wait_for_queue_count() {
	local queue_name="$1"
	local expected="$2"
	local attempts="${3:-30}"

	for _ in $(seq 1 "$attempts"); do
		local count
		count="$(
			docker exec frontend-backend-rabbitmq \
				rabbitmqctl list_queues name messages --silent \
				| awk -v queue="$queue_name" '$1 == queue { print $2 }'
		)"

		if [[ "$count" == "$expected" ]]; then
			return 0
		fi

		sleep 1
	done

	echo "Timed out waiting for $queue_name to contain $expected messages" >&2
	docker exec frontend-backend-rabbitmq \
		rabbitmqctl list_queues name messages messages_ready messages_unacknowledged
	return 1
}

purge_queue() {
	local queue_name="$1"

	docker exec frontend-backend-rabbitmq \
		rabbitmqctl purge_queue "$queue_name" >/dev/null
}

post_task() {
	local payload="$1"

	curl -fsS http://127.0.0.1:3001/tasks \
		-H "content-type: application/json" \
		--data "$payload"
}

cd "$ROOT_DIR"

echo "==> Starting RabbitMQ"
docker compose up -d rabbitmq

echo "==> Waiting for RabbitMQ Management UI"
wait_for_http "http://127.0.0.1:15672"

echo "==> Setting up queues"
pnpm rabbit:setup

echo "==> Purging queues from previous runs"
purge_queue "tasks.queue"
purge_queue "tasks.retry.queue"
purge_queue "tasks.dlq"

echo "==> Starting Producer API"
pnpm tasks:api >"$LOG_DIR/api.log" 2>&1 &
API_PID=$!
wait_for_http "http://127.0.0.1:3001/health"

echo "==> Starting two workers"
WORKER_ID=1 pnpm worker >"$LOG_DIR/worker-1.log" 2>&1 &
WORKER_1_PID=$!
WORKER_ID=2 pnpm worker >"$LOG_DIR/worker-2.log" 2>&1 &
WORKER_2_PID=$!

sleep 2

echo "==> Sending normal tasks"
post_task '{"type":"email","payload":{"to":"a@example.com","subject":"Task A","durationMs":300}}' >/dev/null
post_task '{"type":"email","payload":{"to":"b@example.com","subject":"Task B","durationMs":300}}' >/dev/null
post_task '{"type":"email","payload":{"to":"c@example.com","subject":"Task C","durationMs":300}}' >/dev/null

sleep 3

if ! grep -q "\[Worker 1\] Task .* completed" "$LOG_DIR/worker-1.log"; then
	echo "Worker 1 did not complete any task" >&2
	exit 1
fi

if ! grep -q "\[Worker 2\] Task .* completed" "$LOG_DIR/worker-2.log"; then
	echo "Worker 2 did not complete any task" >&2
	exit 1
fi

echo "==> Sending failing task to test retry and DLQ"
post_task '{"type":"fail","payload":{"forceFail":true,"durationMs":100}}' >/dev/null

wait_for_queue_count "tasks.dlq" "1" 30
wait_for_queue_count "tasks.retry.queue" "0" 30
wait_for_queue_count "tasks.queue" "0" 30

echo "==> Queue state"
docker exec frontend-backend-rabbitmq \
	rabbitmqctl list_queues name messages messages_ready messages_unacknowledged

echo
echo "==> RabbitMQ integration test passed"
