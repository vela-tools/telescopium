FROM node:26.15.1-trixie-slim@sha256:a74d637856659a6f5bb7e8e815a0c9c0be1901711ae0d0279c1e8a53e8d0c27e AS builder

WORKDIR /app

COPY package.json package-lock.json .npmrc ./
RUN npm ci --ignore-scripts

COPY . .
RUN npm run build

FROM scratch AS app-dist

COPY --from=builder /app/dist /

FROM nginx/nginx-unprivileged:1.31.11-alpine-slim@sha256:41186d0f4620ce732fbd36d2119ddc33df5b8e608cebbda849bf46ffbbfa2eaa AS runtime

COPY --from=app-dist / /usr/share/nginx/html
COPY LICENSE.md NOTICE.md /usr/share/nginx/html/licenses/
COPY nginx/default.conf /etc/nginx/conf.d/default.conf
COPY nginx/security-headers.conf /etc/nginx/telescopium/security-headers.conf
COPY --chmod=755 nginx/40-telescopium-config.sh /docker-entrypoint.d/40-telescopium-config.sh

USER 101

EXPOSE 7362

HEALTHCHECK --interval=30s --timeout=3s CMD wget -qO /dev/null http://127.0.0.1:7362/ || exit 1
