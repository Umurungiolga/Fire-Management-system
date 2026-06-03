FROM node:20-alpine
WORKDIR /app
COPY package.json package-lock.json* ./
COPY packages/common/package.json ./packages/common/
COPY services/extinguisher-service/package.json ./services/extinguisher-service/
RUN npm install --omit=dev --workspaces --include-workspace-root || npm install --omit=dev
COPY packages/common ./packages/common
COPY services/extinguisher-service ./services/extinguisher-service
WORKDIR /app/services/extinguisher-service
EXPOSE 4002
CMD ["node", "src/server.js"]
