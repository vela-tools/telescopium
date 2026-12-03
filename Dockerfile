FROM node:26.13.1-trixie-slim@sha256:615a27817f7b9508f0de73eb1cc8fc8894ab122bee56c1a7a568b72cd1032067 AS builder

WORKDIR /app

COPY package.json package-lock.json .npmrc ./
RUN npm ci --ignore-scripts

COPY . .
RUN npm run build

FROM scratch AS app-dist

COPY --from=builder /app/dist /

FROM nginx/nginx-unprivileged:1.31.10-alpine-slim@sha256:fb5a2e7312fbeb24915eae41ed734b0ad0dcb1d58c25fd02087a09f548905c7c AS runtime

COPY --from=app-dist / /usr/share/nginx/html
COPY LICENSE.md NOTICE.md /usr/share/nginx/html/licenses/
COPY nginx/default.conf /etc/nginx/conf.d/default.conf
COPY nginx/security-headers.conf /etc/nginx/telescopium/security-headers.conf
COPY --chmod=755 nginx/40-telescopium-config.sh /docker-entrypoint.d/40-telescopium-config.sh

USER 101

EXPOSE 7362

HEALTHCHECK --interval=30s --timeout=3s CMD wget -qO /dev/null http://127.0.0.1:7362/ || exit 1
