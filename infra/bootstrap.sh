#!/usr/bin/env bash
# Egyszeri beüzemelés egy friss Ubuntu gépen.
#
#   sudo bash infra/bootstrap.sh
#
# Telepíti a Dockert, elkészíti az infra/.env-et véletlen jelszavakkal,
# elindítja a Postgrest és a CMS-t, majd betölti a markdown tartalmat.
# A tunnel tokenjét utólag kell beírni — az a Cloudflare felületéről jön.
set -euo pipefail

cd "$(dirname "$0")/.."
ROOT="$(pwd)"
echo "▸ projekt: $ROOT"

# ---------------------------------------------------------------- Docker
if ! command -v docker >/dev/null 2>&1; then
  echo "▸ Docker telepítése"
  apt-get update -qq
  apt-get install -y -qq ca-certificates curl gnupg
  install -m 0755 -d /etc/apt/keyrings
  curl -fsSL https://download.docker.com/linux/ubuntu/gpg |
    gpg --dearmor -o /etc/apt/keyrings/docker.gpg
  chmod a+r /etc/apt/keyrings/docker.gpg
  echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.gpg] \
https://download.docker.com/linux/ubuntu $(. /etc/os-release && echo "$VERSION_CODENAME") stable" \
    >/etc/apt/sources.list.d/docker.list
  apt-get update -qq
  apt-get install -y -qq docker-ce docker-ce-cli containerd.io \
    docker-buildx-plugin docker-compose-plugin
else
  echo "▸ Docker megvan: $(docker --version)"
fi

# ------------------------------------------------------------------ .env
if [ ! -f infra/.env ]; then
  echo "▸ infra/.env létrehozása véletlen jelszavakkal"
  cat >infra/.env <<EOF
POSTGRES_PASSWORD=$(openssl rand -hex 24)
PAYLOAD_SECRET=$(openssl rand -hex 32)

# Cloudflare Zero Trust -> Networks -> Tunnels -> a tunnel tokenje
TUNNEL_TOKEN=

# Publikálás után lefutó parancs. Üresen hagyva nincs automatikus deploy.
DEPLOY_COMMAND=
EOF
  chmod 600 infra/.env
else
  echo "▸ infra/.env már létezik, nem nyúlok hozzá"
fi

# A cloudflared külön Compose-profilban van, így token nélkül el sem indul.
PROFILE_ARGS=()
if grep -q '^TUNNEL_TOKEN=.\+' infra/.env; then
  echo "▸ tunnel token megvan, a cloudflared is indul"
  PROFILE_ARGS=(--profile tunnel)
else
  echo "▸ nincs tunnel token — csak a Postgres és a CMS indul"
fi

# --------------------------------------------------------------- indítás
echo "▸ konténerek indítása"
cd infra
docker compose "${PROFILE_ARGS[@]}" up -d --build

echo "▸ várakozás a CMS-re"
for i in $(seq 1 60); do
  if curl -fsS -o /dev/null http://127.0.0.1:3001/admin 2>/dev/null; then
    echo "▸ a CMS válaszol"
    break
  fi
  sleep 3
done

# ------------------------------------------------------- tartalom import
cd "$ROOT"
echo
echo "✓ Kész."
echo
echo "Következő lépések:"
echo "  1. Nyisd meg: http://$(hostname -I | awk '{print $1}'):3001/admin"
echo "     és hozd létre az első szerkesztőt."
echo "  2. A markdown tartalom betöltése az adatbázisba:"
echo "       docker compose -f infra/docker-compose.yml exec cms npm run import"
echo "  3. Tunnel: írd be a TUNNEL_TOKEN-t az infra/.env-be, majd"
echo "       docker compose -f infra/docker-compose.yml --profile tunnel up -d cloudflared"
