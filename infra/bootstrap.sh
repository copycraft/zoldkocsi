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

# -------------------------------------------------------------- memória
# A Next build a legéhesebb lépés. Egy kis Proxmox VM-en OOM-killt kap
# (exit 137), ezért swapet teszünk alá, ha nincs elég RAM.
MEM_MB=$(free -m | awk '/^Mem:/{print $2}')
SWAP_MB=$(free -m | awk '/^Swap:/{print $2}')
echo "▸ memória: ${MEM_MB} MB RAM, ${SWAP_MB} MB swap"

if [ "$MEM_MB" -lt 3500 ] && [ "$SWAP_MB" -lt 2000 ] && [ ! -f /swapfile ]; then
  echo "▸ kevés a memória a buildhez — 4 GB swapfile létrehozása"
  fallocate -l 4G /swapfile 2>/dev/null || dd if=/dev/zero of=/swapfile bs=1M count=4096 status=none
  chmod 600 /swapfile
  mkswap /swapfile >/dev/null
  swapon /swapfile
  grep -q "^/swapfile" /etc/fstab || echo "/swapfile none swap sw 0 0" >> /etc/fstab
  echo "▸ swap bekapcsolva (újraindítás után is megmarad)"
fi

# ------------------------------------------------------------------ .env
if [ ! -f infra/.env ]; then
  echo "▸ infra/.env létrehozása véletlen jelszavakkal"
  cat >infra/.env <<EOF
POSTGRES_PASSWORD=$(openssl rand -hex 24)
PAYLOAD_SECRET=$(openssl rand -hex 32)

# Cloudflare Zero Trust -> Networks -> Tunnels -> a tunnel tokenje
TUNNEL_TOKEN=

# A nyilvános cím, amin az admin elérhető. Üresen: bármelyik hostnév jó.
PUBLIC_URL=

# 0.0.0.0, ha a tunnel másik gépen fut (akkor kell elé hitelesítés).
CMS_BIND=127.0.0.1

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

# ----------------------------------------------------------- UDP puffer
# A cloudflared QUIC-ot használ, és nagyobb UDP fogadópuffert szeretne.
# Enélkül működik, csak figyelmeztet és kevésbé hatékony nagy forgalomnál.
if [ "$(sysctl -n net.core.rmem_max 2>/dev/null || echo 0)" -lt 7500000 ]; then
  echo "▸ UDP fogadópuffer megemelése (QUIC)"
  sysctl -w net.core.rmem_max=7500000 >/dev/null
  sysctl -w net.core.wmem_max=7500000 >/dev/null
  grep -q "^net.core.rmem_max" /etc/sysctl.conf ||
    printf "net.core.rmem_max=7500000
net.core.wmem_max=7500000
" >> /etc/sysctl.conf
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
