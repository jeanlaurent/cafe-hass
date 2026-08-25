# syntax=docker/dockerfile:1

# ──────────────────────────────────────────────────────────────────────────────
# Stage 1 — Build
# ──────────────────────────────────────────────────────────────────────────────
FROM node:20-alpine AS build

WORKDIR /app

# Enable Yarn 4 via corepack (version is pinned in package.json#packageManager)
RUN corepack enable

# Copy repo contents (node_modules excluded via .dockerignore)
COPY . .

# Install dependencies with the frozen lockfile
RUN yarn install --immutable

# Build all workspace packages (shared → transpiler → frontend)
# frontend dist lands at packages/frontend/dist/
RUN yarn build

# ──────────────────────────────────────────────────────────────────────────────
# Stage 2 — Serve
# ──────────────────────────────────────────────────────────────────────────────
FROM nginx:alpine AS serve

# Replace default nginx site config
COPY docker/nginx.conf /etc/nginx/conf.d/default.conf

# Copy the built frontend assets into the sub-path nginx will serve
COPY --from=build /app/packages/frontend/dist /usr/share/nginx/html/cafe-hass

# Copy and register the entrypoint script
COPY docker/entrypoint.sh /entrypoint.sh
RUN chmod +x /entrypoint.sh

EXPOSE 80

ENTRYPOINT ["/entrypoint.sh"]
CMD ["nginx", "-g", "daemon off;"]
