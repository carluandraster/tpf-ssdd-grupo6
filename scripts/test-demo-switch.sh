#!/usr/bin/env bash
set -euo pipefail

script_dir="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
script="$script_dir/demo-switch.sh"
work_dir="$(mktemp -d)"
trap 'rm -rf -- "$work_dir"' EXIT

own_origin='http://10.2.111.80:3000'
peer_origin='http://192.168.1.42:4000'
old_config=$'BACKEND_INTERNAL_URL=http://old-backend:3001\nCORS_ORIGINS=http://old-frontend:8080'
mkdir -p "$work_dir/bin"

cat > "$work_dir/bin/docker" <<'MOCK_DOCKER'
#!/usr/bin/env bash
set -euo pipefail
printf '%s\n' "$*" >> "$MOCK_STATE_DIR/docker.log"
if [[ " $* " == *' up -d --no-build --wait backend frontend '* ]]; then
  count=0
  if [[ -f "$MOCK_STATE_DIR/up-count" ]]; then
    read -r count < "$MOCK_STATE_DIR/up-count"
  fi
  count=$((count + 1))
  printf '%s\n' "$count" > "$MOCK_STATE_DIR/up-count"
  if [[ "${MOCK_FAIL_UP_ON:-0}" == "$count" ]]; then
    exit 42
  fi
fi
MOCK_DOCKER

cat > "$work_dir/bin/curl" <<'MOCK_CURL'
#!/usr/bin/env bash
set -euo pipefail
printf '%s\n' "$*" >> "$MOCK_STATE_DIR/curl.log"
origin=''
preflight=0
while (( $# > 0 )); do
  if [[ "$1" == '-X' && "${2:-}" == 'OPTIONS' ]]; then
    preflight=1
  fi
  if [[ "$1" == '-H' && "${2:-}" == Origin:\ * ]]; then
    origin="${2#Origin: }"
  fi
  shift
done
if (( preflight == 1 )); then
  printf 'HTTP/1.1 204 No Content\r\n'
  if [[ "${MOCK_DENY_PREFLIGHT:-0}" != '1' ]]; then
    printf 'Access-Control-Allow-Origin: %s\r\n' "$origin"
  fi
  printf '\r\n'
fi
MOCK_CURL
chmod +x "$work_dir/bin/docker" "$work_dir/bin/curl"

fail() {
  printf 'FALLÓ: %s\n' "$1" >&2
  exit 1
}

new_case() {
  local dir="$work_dir/$1"
  mkdir -p "$dir"
  printf 'CORS_ORIGINS=%s\n' "$own_origin" > "$dir/.env"
  printf '%s\n' "$old_config" > "$dir/.demo.env"
  : > "$dir/compose.deploy.yaml"
}

run_case() {
  local dir="$work_dir/$1" mode="$2" ip="${3:-}" port="${4:-}"
  local fail_up="${5:-0}" deny_preflight="${6:-0}"
  (
    cd -- "$dir"
    env PATH="$work_dir/bin:$PATH" MOCK_STATE_DIR="$dir" \
      MOCK_FAIL_UP_ON="$fail_up" MOCK_DENY_PREFLIGHT="$deny_preflight" \
      DEMO_MODE="$mode" DEMO_PEER_IP="$ip" DEMO_PEER_PORT="$port" \
      bash "$script"
  ) > "$dir/stdout" 2> "$dir/stderr"
}

assert_config() {
  local dir="$work_dir/$1" expected="$2"
  [[ "$(cat "$dir/.demo.env")" == "$expected" ]] || fail "configuración inesperada en $1"
}

assert_logged() {
  local file="$work_dir/$1/$2" expected="$3"
  [[ -f "$file" ]] && grep -Fq -- "$expected" "$file" || fail "falta '$expected' en $1/$2"
}

new_case propio
run_case propio propio || fail 'modo propio'
assert_config propio $'BACKEND_INTERNAL_URL=http://backend:3001\nCORS_ORIGINS=http://10.2.111.80:3000'
assert_logged propio docker.log 'config --quiet'
assert_logged propio docker.log 'up -d --no-build --wait backend frontend'
assert_logged propio curl.log 'http://127.0.0.1:3000/api/v1/capabilities'

new_case backend_externo
run_case backend_externo backend_externo 192.168.1.42 4000 || fail 'modo backend_externo'
assert_config backend_externo $'BACKEND_INTERNAL_URL=http://192.168.1.42:4000\nCORS_ORIGINS=http://10.2.111.80:3000'
assert_logged backend_externo curl.log "$peer_origin/api/v1/capabilities"
assert_logged backend_externo docker.log 'up -d --no-build --wait backend frontend'

new_case frontend_externo
run_case frontend_externo frontend_externo 192.168.1.42 4000 || fail 'modo frontend_externo'
assert_config frontend_externo $'BACKEND_INTERNAL_URL=http://backend:3001\nCORS_ORIGINS=http://10.2.111.80:3000,http://192.168.1.42:4000'
assert_logged frontend_externo curl.log "Origin: $peer_origin"
assert_logged frontend_externo curl.log 'Access-Control-Request-Method: GET'

new_case invalid_ip
if run_case invalid_ip backend_externo 999.2.3.4 4000; then
  fail 'se aceptó una IPv4 inválida'
fi
assert_config invalid_ip "$old_config"
[[ ! -e "$work_dir/invalid_ip/docker.log" ]] || fail 'entrada inválida ejecutó Docker'
[[ ! -e "$work_dir/invalid_ip/curl.log" ]] || fail 'entrada inválida ejecutó curl'

new_case invalid_public_ip
if run_case invalid_public_ip backend_externo 8.8.8.8 4000; then
  fail 'se aceptó una IPv4 pública'
fi
assert_config invalid_public_ip "$old_config"

new_case own_ip
if run_case own_ip backend_externo 10.2.111.80 3000; then
  fail 'se aceptó la IP del propio servidor'
fi
assert_config own_ip "$old_config"

new_case rollback
if run_case rollback frontend_externo 192.168.1.42 4000 0 1; then
  fail 'se aceptó un preflight CORS rechazado'
fi
assert_config rollback "$old_config"
[[ "$(cat "$work_dir/rollback/up-count")" == '2' ]] || fail 'no se recrearon los servicios al restaurar'
assert_logged rollback stderr 'se restauró la configuración anterior'

new_case rollback_up
if run_case rollback_up backend_externo 192.168.1.42 4000 1; then
  fail 'se aceptó una recreación fallida'
fi
assert_config rollback_up "$old_config"
[[ "$(cat "$work_dir/rollback_up/up-count")" == '2' ]] || fail 'no se reintentó con la configuración anterior'

printf 'OK: propio, backend externo, frontend externo, entrada inválida y rollback\n'
