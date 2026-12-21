# build from the repo root, tsconfig.base.json lives there
FROM node:24-alpine AS build
WORKDIR /repo/web

COPY web/package.json web/package-lock.json ./
RUN npm ci

COPY tsconfig.base.json ../
COPY web/ ./
RUN npm run build

# same as the official nginx image, but doesn't run as root
FROM nginxinc/nginx-unprivileged:1.30-alpine
COPY web/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /repo/web/dist/claimly-web/browser /usr/share/nginx/html
EXPOSE 8080
