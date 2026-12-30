# Build

FROM node:24 AS build

WORKDIR /debugr

RUN npm install --global pnpm
RUN git clone https://github.com/cdn77/debugr.git .
RUN pnpm install --frozen-lockfile
RUN pnpm -r build
RUN pnpm --filter ui deploy --prod app

# Runtime

FROM node:24-slim AS runtime

WORKDIR /debugr

COPY --from=build /debugr/app ./
COPY config.yml ./
ENV NODE_ENV=production
EXPOSE 4000
CMD ["node", "."]
