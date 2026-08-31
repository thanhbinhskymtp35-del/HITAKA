# =========================================================
# Stage 1: Build Frontend Admin
# =========================================================
FROM node:20-alpine AS build
WORKDIR /app

# Copy package files for dependency caching
COPY src/Hitaka.Web.Admin/package*.json ./
RUN npm install

# Copy source files
COPY src/Hitaka.Web.Admin/ ./

# Build production bundle
ARG VITE_API_URL=/api
ARG VITE_HUB_URL=/hubs/hitaka
ENV VITE_API_URL=$VITE_API_URL
ENV VITE_HUB_URL=$VITE_HUB_URL

RUN npm run build

# =========================================================
# Stage 2: Runtime Nginx
# =========================================================
FROM nginx:alpine AS runtime
COPY --from=build /app/dist /usr/share/nginx/html
COPY src/Hitaka.Web.Admin/nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
