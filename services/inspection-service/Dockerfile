FROM node:20-alpine
WORKDIR /app
COPY package.json package-lock.json* ./
COPY packages/common/package.json ./packages/common/
COPY services/inspection-service/package.json ./services/inspection-service/
RUN npm install --omit=dev --workspaces --include-workspace-root || npm install --omit=dev
COPY packages/common ./packages/common
COPY services/inspection-service ./services/inspection-service
WORKDIR /app/services/inspection-service
EXPOSE 4003
CMD ["node", "src/server.js"]
