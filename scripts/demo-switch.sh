#!/usr/bin/env bash
set -euo pipefail
umask 077

if [[ ! -s .env || ! -f .demo.env || ! -f compose.deploy.yaml ]]; then
  echo 'Primero desplegá la versión nueva de local en el servidor.' >&2
  exit 1
fi

mode="${DEMO_MODE:-}"
peer_ip="${DEMO_PEER_IP:-}"
peer_port="${DEMO_PEER_PORT:-}"
own_origin="$(sed -n 's/^CORS_ORIGINS=//p' .env)"
if [[ -z "$own_origin" || "$own_origin" == *$'\n'* || "$own_origin" == *,* ]]; then
  echo 'El origen propio del servidor no está configurado en .env.' >&2
  exit 1
fi

backend_url='http://backend:3001'
cors_origins="$own_origin"
peer_origin=''

case "$mode" in
  propio) ;;
  backend_externo|frontend_externo)
    if [[ ! "$peer_ip" =~ ^([0-9]{1,3}\.){3}[0-9]{1,3}$ || ! "$peer_port" =~ ^[1-9][0-9]{0,4}$ ]]; then
      echo 'Ingresá una IPv4 y un puerto válidos del otro grupo.' >&2
      exit 1
    fi
    IFS=. read -r octet1 octet2 octet3 octet4 <<< "$peer_ip"
    for octet in "$octet1" "$octet2" "$octet3" "$octet4"; do
      if [[ ! "$octet" =~ ^(0|[1-9][0-9]{0,2})$ ]] || (( octet > 255 )); then
        echo 'La dirección IPv4 del otro grupo no es válida.' >&2
        exit 1
      fi
    done
    if (( peer_port > 65535 )); then
      echo 'El puerto del otro grupo debe estar entre 1 y 65535.' >&2
      exit 1
    fi
    if ! (( octet1 == 10 || (octet1 == 172 && octet2 >= 16 && octet2 <= 31) ||
      (octet1 == 192 && octet2 == 168) )); then
      echo 'Usá una IPv4 privada de la red de la demostración.' >&2
      exit 1
    fi
    own_ip="${own_origin#http://}"
    own_ip="${own_ip%%:*}"
    if [[ "$peer_ip" == "$own_ip" ]]; then
      echo 'Ingresá la IP del otro grupo, no la de este servidor.' >&2
      exit 1
    fi
    peer_origin="http://$peer_ip:$peer_port"
    if [[ "$mode" == backend_externo ]]; then
      backend_url="$peer_origin"
      curl -fsS --connect-timeout 3 --max-time 10 \
        "$backend_url/api/v1/capabilities" >/dev/null
    else
      cors_origins="$own_origin,$peer_origin"
    fi
    ;;
  *)
    echo 'Modo inválido. Elegí propio, backend_externo o frontend_externo.' >&2
    exit 1
    ;;
esac

compose() {
  docker compose --env-file .env --env-file .demo.env -f compose.deploy.yaml "$@"
}

candidate=''
backup=''
applied=0
cleanup() {
  status=$?
  trap - EXIT
  if (( status != 0 && applied == 1 )); then
    if cp -- "$backup" .demo.env; then
      echo 'Falló el cambio; se restauró la configuración anterior.' >&2
      if ! compose up -d --no-build --wait backend frontend; then
        echo 'No se pudo restablecer los contenedores; revisá el servidor.' >&2
      fi
    else
      echo 'No se pudo restaurar .demo.env; revisá el servidor.' >&2
    fi
  fi
  [[ -z "$candidate" ]] || rm -f -- "$candidate"
  [[ -z "$backup" ]] || rm -f -- "$backup"
  exit "$status"
}
trap cleanup EXIT
trap 'exit 130' INT
trap 'exit 143' TERM

candidate="$(mktemp .demo.env.next.XXXXXX)"
backup="$(mktemp .demo.env.prev.XXXXXX)"
cp -- .demo.env "$backup"
printf 'BACKEND_INTERNAL_URL=%s\nCORS_ORIGINS=%s\n' \
  "$backend_url" "$cors_origins" > "$candidate"
docker compose --env-file .env --env-file "$candidate" -f compose.deploy.yaml config --quiet
mv -- "$candidate" .demo.env
candidate=''
applied=1

compose up -d --no-build --wait backend frontend
curl -fsS --connect-timeout 3 --max-time 10 \
  http://127.0.0.1:3000/api/v1/capabilities >/dev/null

if [[ "$mode" == frontend_externo ]]; then
  headers="$(curl -fsS --connect-timeout 3 --max-time 10 \
    -o /dev/null -D - -X OPTIONS \
    -H "Origin: $peer_origin" \
    -H 'Access-Control-Request-Method: GET' \
    http://127.0.0.1:3000/api/v1/capabilities)"
  if ! printf '%s\n' "$headers" | tr -d '\r' | \
    grep -Fxiq "Access-Control-Allow-Origin: $peer_origin"; then
    echo 'El backend no autorizó el origen del frontend externo.' >&2
    exit 1
  fi
fi

printf 'Intercambio aplicado: %s\n' "$mode"
