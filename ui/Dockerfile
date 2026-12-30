# Build

FROM node:24 AS build

RUN npm install --global --allow-scripts=pnpm pnpm
RUN pnpm config set store-dir /var/cache/pnpm --global

WORKDIR /debugr
ENV repoRawUrl="https://github.com/cdn77/debugr/raw/refs/heads/main"
ADD "${repoRawUrl}/package.json" "${repoRawUrl}/pnpm-lock.yaml" "${repoRawUrl}/pnpm-workspace.yaml" ./
RUN --mount=type=cache,id=pnpm,target=/var/cache/pnpm \
    pnpm install --frozen-lockfile

ADD https://github.com/cdn77/debugr.git ./
RUN pnpm --filter ui... build
RUN pnpm --filter ui deploy --prod app

# Runtime

FROM node:24-slim AS runtime

WORKDIR /debugr

COPY --from=build /debugr/app ./
ENV NODE_ENV=production PORT=4000
EXPOSE 4000
CMD ["node", "."]
