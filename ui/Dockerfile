# Build

FROM node:24 AS build

RUN npm install --global --allow-scripts=pnpm pnpm

WORKDIR /debugr
ENV repoRawUrl="https://github.com/cdn77/debugr/raw/refs/heads/main"
ADD "${repoRawUrl}/pnpm-lock.yaml" "${repoRawUrl}/pnpm-workspace.yaml" ./
RUN pnpm fetch --filter ./ui...

ADD https://github.com/cdn77/debugr.git ./
RUN pnpm install --offline --frozen-lockfile --filter ./ui...
RUN pnpm --filter ui... build
RUN pnpm --filter ui deploy --prod app

# Runtime

FROM node:24-slim AS runtime

RUN adduser --system --uid 1001 debugr

WORKDIR /debugr
COPY --from=build /debugr/app ./
USER debugr
ENV NODE_ENV=production
EXPOSE 3000
CMD ["node", "."]
