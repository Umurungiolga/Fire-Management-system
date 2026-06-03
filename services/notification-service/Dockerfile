FROM node:20-alpine
WORKDIR /app
COPY package.json package-lock.json* ./
COPY packages/common/package.json ./packages/common/
COPY services/notification-service/package.json ./services/notification-service/
RUN npm install --omit=dev --workspaces --include-workspace-root || npm install --omit=dev
COPY packages/common ./packages/common
COPY services/notification-service ./services/notification-service
WORKDIR /app/services/notification-service
EXPOSE 4005
CMD ["node", "src/server.js"]
