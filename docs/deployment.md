# Deployment

The app needs a running [SPARK backend](../../backend/README.md) that this server can reach. The browser never calls the backend directly, so it can stay on a private network.

## Environment variables

| Variable | When | Value |
|---|---|---|
| `BACKEND_URL` | run time | Backend address, e.g. `http://backend:8888` |
| `NEXT_PUBLIC_APP_URL` | build time | Public address, for metadata |
| `BUILD_STANDALONE` | build time | `true` for Docker; the Dockerfiles set it |

Serve production over HTTPS: the session cookies are `Secure`, so browsers drop them on plain HTTP (except on localhost).

## Docker

`Dockerfile` runs on Node.js, `Dockerfile.bun` on Bun.

```bash
docker build -t spark-frontend .

docker run -d -p 3000:3000 \
  -e BACKEND_URL=http://backend:8888 \
  --restart unless-stopped \
  --name spark-frontend \
  spark-frontend
```

To set `NEXT_PUBLIC_APP_URL`, put it in the build environment, for example with an `ENV` line in the build stage.

## Without Docker

```bash
bun install --frozen-lockfile
bun run build
BACKEND_URL=http://localhost:8888 bun run start
```

On Vercel, connect the repository and set the variables in the dashboard. The backend must then have a public HTTPS address.
