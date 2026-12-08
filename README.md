# hoie.kim

Personal site and project showcase, served by a minimal Rust HTTP server (`hyper` + `tokio`) with a React + TypeScript frontend built with Vite.

## Development

```bash
bun install
bun run build-client
cargo run
```

The server listens on `PORT` (default `3333`), serves `build/client`, and exposes `GET /api/health`.

For frontend hot reload:

```bash
cargo run            # http://localhost:3333
bun run dev          # http://localhost:5173 (proxies /api to :3333)
```

## Healthcheck

```bash
hoie-kim health
```

Probes `http://127.0.0.1:$PORT/api/health` and exits `0` on `200 OK`.
