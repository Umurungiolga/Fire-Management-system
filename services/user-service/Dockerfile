# Build context is the repo ROOT (see docker-compose.yml) so the workspace
# package @twz/common is available to install.
FROM node:20-alpine
WORKDIR /app

# Install workspace deps (root + this service + common)
COPY package.json package-lock.json* ./
COPY packages/common/package.json ./packages/common/
COPY services/user-service/package.json ./services/user-service/
RUN npm install --omit=dev --workspaces --include-workspace-root || npm install --omit=dev

# Copy source
COPY packages/common ./packages/common
COPY services/user-service ./services/user-service

WORKDIR /app/services/user-service
EXPOSE 4001
CMD ["node", "src/server.js"]
