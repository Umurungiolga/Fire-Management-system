FROM node:20-alpine
WORKDIR /app
COPY package.json package-lock.json* ./
COPY packages/common/package.json ./packages/common/
COPY services/reporting-service/package.json ./services/reporting-service/
RUN npm install --omit=dev --workspaces --include-workspace-root || npm install --omit=dev
COPY packages/common ./packages/common
COPY services/reporting-service ./services/reporting-service
WORKDIR /app/services/reporting-service
EXPOSE 4004
CMD ["node", "src/server.js"]
