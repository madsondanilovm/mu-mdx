#!/bin/bash
# isolated copy: its own network, database and containers; the live game is only read (pg_dumpall)
cd /root/bt2 || exit 1
case "$1" in
up)
 docker build -q -t mu-openmu:bottest openmu > build.log 2>&1 || { grep -E 'error|ERROR' build.log | sort -u | head -20; exit 1; }
 docker network create bottest >/dev/null
 PW=$(grep -m1 -E '^POSTGRES_PASSWORD|^DB_ADMIN_PW' /etc/mu-server/env/*.env | head -1 | sed 's/^[^=]*=//')
 docker run -d --name bottest-db --network bottest --network-alias database -e POSTGRES_PASSWORD="${PW:-x}" postgres:18 >/dev/null; sleep 8
 docker exec mu-database pg_dumpall -U postgres | docker exec -i bottest-db psql -q -U postgres >/dev/null 2>&1
 docker run -d --name bottest-openmu --network bottest --env-file /etc/mu-server/env/openmu.env -e DB_HOST=database -e MU_BOTS=on mu-openmu:bottest >/dev/null
 echo LIGADO;;
log) docker logs bottest-openmu 2>&1 | grep -E "TESTE|MDx|stumbled|failed" | sed 's/^.*+00:00 //; s/MUnique.OpenMU.GameLogic.//' | cut -c1-230 | ${2:-tail} ${3:--n40};;
down) docker rm -f bottest-openmu bottest-db >/dev/null; docker network rm bottest >/dev/null; docker rmi mu-openmu:bottest >/dev/null; rm -rf /root/bt2; echo LIMPO;;
esac
