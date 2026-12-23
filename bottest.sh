#!/bin/bash
# A copy of the game with its own network and a copy of the database; the live one is never touched.
set -e
R=/tmp/mdxbots; rm -rf $R; mkdir -p $R
git -C /opt/mu-server fetch -q origin mdx-bots
git -C /opt/mu-server archive FETCH_HEAD openmu | tar x -C $R
docker build -t mu-openmu:bottest $R/openmu > /tmp/botbuild.log 2>&1 || { grep error /tmp/botbuild.log | sort -u | cut -c1-240; exit 1; }
docker rm -f bottest-openmu >/dev/null 2>&1 || true
docker network create bottest >/dev/null 2>&1 || true
if [ "$1" = db ]; then
  docker rm -f -v bottest-db >/dev/null 2>&1 || true
  docker run -d --name bottest-db --network bottest --network-alias database -e POSTGRES_PASSWORD=x postgres:18 >/dev/null
  until docker exec bottest-db pg_isready -q -h 127.0.0.1 -U postgres; do sleep 1; done
  docker exec mu-database pg_dumpall -U postgres | docker exec -i bottest-db psql -q -U postgres >/dev/null 2>&1 || true
fi
docker run -d --name bottest-openmu --network bottest --env-file /etc/mu-server/env/openmu.env -e DB_HOST=database -e MU_BOTS=on mu-openmu:bottest >/dev/null
docker ps --format '{{.Names}} {{.Status}}' | grep -E 'bottest|mu-openmu'
echo NO AR
