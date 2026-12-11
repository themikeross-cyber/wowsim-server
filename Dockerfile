# simulationcraftorg/simc:latest is Alpine. Its binary is /app/SimulationCraft/simc.
FROM simulationcraftorg/simc:latest AS simc

FROM node:20-alpine

RUN apk add --no-cache libcurl libgcc libstdc++

COPY --from=simc /app/SimulationCraft/simc /usr/local/bin/simc
RUN chmod 755 /usr/local/bin/simc

# No arguments. A missing or unexecutable binary exits 126 or 127 and fails the build.
RUN simc || code=$?; if [ "${code:-0}" -ge 126 ]; then exit "$code"; fi

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci --omit=dev

COPY . .

ENV PORT=3001
EXPOSE 3001

USER node

CMD ["node", "src/index.js"]
