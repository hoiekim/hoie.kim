FROM oven/bun:1.4.4 AS client

WORKDIR /app

COPY package.json bun.lock ./
RUN bun install --frozen-lockfile

COPY tsconfig.json vite.config.ts ./
COPY src/client src/client
COPY scripts scripts

RUN bun run typecheck && bun run build-client

FROM rust:1.97.0-slim-bookworm AS server

WORKDIR /app

COPY Cargo.toml Cargo.lock ./
COPY src/server src/server

RUN cargo build --release --locked

FROM debian:bookworm-slim

WORKDIR /app

RUN useradd --system --uid 1000 --create-home app

COPY --from=server /app/target/release/hoie-kim ./build/server/hoie-kim
COPY --from=client /app/build/client ./build/client

USER app

ENV PORT=3333

EXPOSE 3333

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD ["/app/build/server/hoie-kim", "health"]

CMD ["/app/build/server/hoie-kim"]
