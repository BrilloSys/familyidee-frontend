#!/usr/bin/env bash
set -euo pipefail
umask 077

image=${1:?Usage: bash release.sh <image> <hostname> <registry-user>}
hostname=${2:?Deployment hostname is required}
registry_user=${3:?Registry username is required}
if [[ ! "$image" =~ ^ghcr\.io/brillosys/familyidee-frontend@sha256:[0-9a-f]{64}$ \
    || ! "$hostname" =~ ^[a-zA-Z0-9][a-zA-Z0-9.-]*$ ]]; then
    echo "Invalid deployment image or hostname" >&2
    exit 2
fi

release_dir=$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd -P)
deployment_dir=$(cd -- "$release_dir/../.." && pwd -P)
unset FAMILY_IDEE_FRONTEND_IMAGE

compose() {
    local directory=$1
    shift
    docker compose --file "$directory/compose.yaml" --env-file "$directory/image.env" "$@"
}

verify() {
    bash "$release_dir/verify.sh" "https://$hostname" --resolve "$hostname:443:127.0.0.1"
}

registry_config=$(mktemp -d "$deployment_dir/.registry.XXXXXX")
previous_release=
activation_started=false

finish() {
    local status=$?
    trap - EXIT
    if (( status != 0 )) && [[ "$activation_started" == true ]]; then
        if [[ -n "$previous_release" ]]; then
            echo "Release failed. Restoring the previous frontend." >&2
            if compose "$previous_release" up -d --wait --wait-timeout 60 && verify; then
                echo "The previous frontend is healthy."
            else
                echo "The previous frontend could not be verified." >&2
            fi
        else
            compose "$release_dir" stop frontend || true
        fi
    fi
    rm -rf -- "$registry_config"
    exit "$status"
}

trap finish EXIT
trap 'exit 129' HUP
trap 'exit 130' INT
trap 'exit 143' TERM

docker --config "$registry_config" login ghcr.io --username "$registry_user" --password-stdin
docker --config "$registry_config" pull "$image"
rm -rf -- "$registry_config"

# The API uses this lock while it migrates the database and starts the proxy.
exec 9>"$deployment_dir/../family-idee/deploy.lock"
flock -w 240 9
if ! docker network inspect family-idee_edge >/dev/null 2>&1; then
    echo "Deploy the Family-Idee API and its Caddy proxy first." >&2
    exit 1
fi
if [[ -L "$deployment_dir/current" ]]; then
    previous_release=$(readlink -f -- "$deployment_dir/current")
    if [[ ! -f "$previous_release/compose.yaml" || ! -f "$previous_release/image.env" ]]; then
        echo "The current release is missing deployment files." >&2
        exit 1
    fi
    if [[ "$previous_release" == "$release_dir" ]]; then
        echo "Stage each deployment in a new release directory." >&2
        exit 2
    fi
fi

printf 'FAMILY_IDEE_FRONTEND_IMAGE=%s\n' "$image" > "$release_dir/image.env"
compose "$release_dir" config --quiet
activation_started=true
compose "$release_dir" up -d --wait --wait-timeout 60
verify

ln -s -- "$release_dir" "$deployment_dir/.current-${release_dir##*/}"
mv -Tf -- "$deployment_dir/.current-${release_dir##*/}" "$deployment_dir/current"
echo "FamilyIdee is healthy at https://$hostname"
