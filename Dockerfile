FROM node:26.14.0-trixie-slim@sha256:0266f6c9d930c7e62881a56f737231ea23fc02b0e96703da0784a09032f71389 AS builder

WORKDIR /app

COPY package.json package-lock.json .npmrc ./
RUN npm ci --ignore-scripts

COPY . .
RUN npm run build

FROM scratch AS app-dist

COPY --from=builder /app/dist /

FROM nginx/nginx-unprivileged:1.31.10-alpine-slim@sha256:f4afc48254dc77ea692ec6979d220e5b1176331c636a4d51c502ffdded6789bd AS runtime

COPY --from=app-dist / /usr/share/nginx/html
COPY LICENSE.md NOTICE.md /usr/share/nginx/html/licenses/
COPY nginx/default.conf /etc/nginx/conf.d/default.conf
COPY nginx/security-headers.conf /etc/nginx/telescopium/security-headers.conf
COPY --chmod=755 nginx/40-telescopium-config.sh /docker-entrypoint.d/40-telescopium-config.sh

USER 101

EXPOSE 7362

HEALTHCHECK --interval=30s --timeout=3s CMD wget -qO /dev/null http://127.0.0.1:7362/ || exit 1
