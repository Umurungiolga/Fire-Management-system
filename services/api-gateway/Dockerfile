FROM node:20-alpine
WORKDIR /app
COPY package.json package-lock.json* ./
COPY packages/common/package.json ./packages/common/
COPY services/api-gateway/package.json ./services/api-gateway/
RUN npm install --omit=dev --workspaces --include-workspace-root || npm install --omit=dev
COPY packages/common ./packages/common
COPY services/api-gateway ./services/api-gateway
WORKDIR /app/services/api-gateway
EXPOSE 8080
CMD ["node", "src/server.js"]
