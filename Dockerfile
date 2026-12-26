FROM node:20-alpine

ENV NODE_ENV=production
ENV PORT=3000
ENV EMAC_DATA_DIR=/app/.data

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY server.js ./
COPY index.html manifest.webmanifest sw.js icon.svg ./
COPY css ./css
COPY js ./js
COPY src ./src
COPY gamified.html vite.gamified.config.mts ./
RUN npm run build:gamified
RUN npm prune --omit=dev

RUN mkdir -p /app/.data && chown -R node:node /app
USER node
VOLUME ["/app/.data"]

EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=3s --start-period=10s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:'+(process.env.PORT||3000)+'/health/live').then(r=>{process.exit(r.ok?0:1)}).catch(()=>process.exit(1))"

CMD ["node", "server.js"]
