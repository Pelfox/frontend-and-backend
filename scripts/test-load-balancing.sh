#!/usr/bin/env sh
set -eu

REQUESTS="${REQUESTS:-10}"
NGINX_URL="${NGINX_URL:-http://localhost:8080/health}"
HAPROXY_URL="${HAPROXY_URL:-http://localhost:8081/health}"

run_test() {
  name="$1"
  url="$2"

  printf "\n%s -> %s\n" "$name" "$url"

  i=1
  while [ "$i" -le "$REQUESTS" ]; do
    body="$(curl -fsS "$url")"
    instance="$(printf "%s" "$body" | sed -n 's/.*"instanceId":"\([^"]*\)".*/\1/p')"
    printf "%s\n" "$instance"
    i=$((i + 1))
  done | sort | uniq -c
}

run_test "Nginx" "$NGINX_URL"
run_test "HAProxy" "$HAPROXY_URL"
