#!/usr/bin/env bash
set -euo pipefail

site=${1:?Usage: bash verify.sh <site-url> [curl-options]}
shift

for path in / /auth/login; do
    html=$(curl -q --fail --silent --show-error --max-time 10 "$@" "$site$path")
    if [[ "$html" != *'id="__nuxt"'* ]]; then
        echo "Expected the Nuxt app at $site$path" >&2
        exit 1
    fi
done

if [[ "$html" =~ src=\"(/_nuxt/[^\"]+\.js)\" ]]; then
    curl -q --fail --silent --show-error --max-time 10 --output /dev/null "$@" "$site${BASH_REMATCH[1]}"
else
    echo "Expected the Nuxt JavaScript entry point at $site/auth/login" >&2
    exit 1
fi

if [[ "$site" == https://* ]]; then
    status=$(curl -q --silent --show-error --max-time 10 --output /dev/null \
        --write-out '%{http_code}' "$@" "$site/healthz")
    if [[ "$status" != 200 ]]; then
        echo "Expected HTTP 200 from the API health check, received $status" >&2
        exit 1
    fi
    status=$(curl -q --silent --show-error --max-time 10 --output /dev/null \
        --write-out '%{http_code}' "$@" "$site/api/auth/me")
    if [[ "$status" != 401 ]]; then
        echo "Expected the API to return 401 to an unauthenticated request, received $status" >&2
        exit 1
    fi
fi
