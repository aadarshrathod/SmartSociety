FROM node:24-bookworm-slim AS client-build
WORKDIR /build
COPY client/package.json client/package-lock.json ./
RUN npm ci
COPY client/index.html client/vite.config.js ./
COPY client/src/ ./src/
RUN npm run build

FROM node:24-bookworm-slim
WORKDIR /app
ENV NODE_ENV=production
COPY server/package.json server/package-lock.json ./
RUN npm ci --omit=dev
COPY server/src/ ./src/
COPY --from=client-build /build/dist/ ./public/
USER node
EXPOSE 5000
CMD ["node", "src/server.js"]
