set -e
cd /root/omtest
git -C /opt/mu-server fetch -q origin mdx-scratch5; rm -rf openmu; git -C /opt/mu-server archive FETCH_HEAD openmu | tar x
docker build -q --target build -t omtest openmu >/dev/null; echo PLUGIN OK
docker network create omt >/dev/null 2>&1 || true
docker run -d --rm --name omtpg --network omt -e POSTGRES_PASSWORD=x postgres:16-alpine >/dev/null; sleep 6
docker run --rm --network omt -v /root/omtest/openmu/shoptest:/t -w /t -e DB='Host=omtpg;Username=postgres;Password=x;Database=postgres' -e MU_BITFLOW_ID=a -e MU_BITFLOW_SECRET=b -e MU_BITFLOW_URL=http://127.0.0.1:9099 omtest dotnet run -c Release -p:OpenMuDir=/openmu 2>&1 | grep -vE 'warning|^\s*$' | cut -c1-200 | tail -60 || true
docker stop omtpg >/dev/null; docker network rm omt >/dev/null
