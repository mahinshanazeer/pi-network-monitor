# Build stage
FROM node:20-alpine AS build

WORKDIR /app

# Set Node.js memory limit for low-RAM devices
ENV NODE_OPTIONS="--max-old-space-size=512"

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

# Serve stage
FROM nginx:alpine

COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
