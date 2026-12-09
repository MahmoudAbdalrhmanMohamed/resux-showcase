FROM node:24-alpine AS build
WORKDIR /app
# .npmrc has to be here, not only in the COPY below: it sets legacy-peer-deps, and
# without it npm ci checks this lockfile against a different resolution and refuses it
# ("Missing: @emnapi/core, @emnapi/wasi-threads, srvx"). That is why the image build
# failed on every Vercel Git deployment while CI, which checks out .npmrc, passed.
COPY package*.json .npmrc ./
# --ignore-scripts: the prepare hook is `resux prepare`, which validates the project and
# needs the source, so it runs after COPY . . instead of during npm ci.
RUN npm ci --ignore-scripts
COPY . .
RUN npm run prepare
RUN npm run build
RUN npm prune --omit=dev

FROM node:24-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=3000
# The node image ships an unprivileged `node` user (uid 1000). The app directory is chowned to it so the server
# can write what it needs at runtime, and nothing in the image runs as root.
COPY --from=build --chown=node:node /app /app
USER node
EXPOSE 3000
CMD ["npm", "run", "start"]
