# Build

FROM node:24 AS build

RUN npm install --global pnpm

WORKDIR /.pnpm
ENV repoRawUrl="https://github.com/cdn77/debugr/raw/refs/heads/main"
ADD "${repoRawUrl}/package.json" "${repoRawUrl}/pnpm-lock.yaml" "${repoRawUrl}/pnpm-workspace.yaml" ./
RUN pnpm install --frozen-lockfile

WORKDIR /debugr
ADD https://github.com/cdn77/debugr.git ./
RUN pnpm --filter ui... build
RUN pnpm --filter ui deploy --prod app

# Runtime

FROM node:24-slim AS runtime

WORKDIR /debugr

COPY --from=build /debugr/app ./
COPY config.yml ./
ENV NODE_ENV=production PORT=4000
EXPOSE 4000
CMD ["node", "."]
