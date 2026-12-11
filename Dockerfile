# onnxruntime-node 1.30 ships a glibc binary (ld-linux-x86-64.so.2).
# Build the simc CLI on bookworm so it links the same libc as the final image.
# CLI only: engine/Makefile, no Qt.
FROM debian:bookworm-slim AS simc

RUN apt-get update \
  && apt-get install -y --no-install-recommends \
    build-essential \
    ca-certificates \
    git \
    libcurl4-openssl-dev \
  && rm -rf /var/lib/apt/lists/*

WORKDIR /src
RUN git clone --depth 1 --branch midnight https://github.com/simulationcraft/simc.git
# release is -O3 without -march=native, so the binary is not tied to the build CPU.
# -j2 stays under Render's 8 GB build memory limit.
RUN make -C simc/engine release -j2

FROM node:20-bookworm-slim

# Runtime libs for the simc CLI. libstdc++ and libgcc come with the Node image.
RUN apt-get update \
  && apt-get install -y --no-install-recommends libcurl4 \
  && rm -rf /var/lib/apt/lists/*

COPY --from=simc /src/simc/engine/simc /usr/local/bin/simc
RUN chmod 755 /usr/local/bin/simc

# No arguments. A missing or unexecutable binary exits 126 or 127 and fails the build.
RUN simc || code=$?; if [ "${code:-0}" -ge 126 ]; then exit "$code"; fi

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci --omit=dev

COPY . .

# Same model download Render runs after install. Cache lands under node_modules.
RUN npm run prefetch:model \
  && chown -R node:node /app

ENV PORT=3001
EXPOSE 3001

USER node

CMD ["node", "src/index.js"]
