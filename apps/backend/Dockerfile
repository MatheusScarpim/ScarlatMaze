FROM node:20-alpine AS builder
WORKDIR /app

COPY apps/backend/package*.json ./
RUN npm install

COPY apps/backend/ .

RUN npm run build
RUN npm prune --production

FROM node:20-alpine
WORKDIR /app
ENV NODE_ENV=production

COPY --from=builder /app/dist ./dist
COPY --from=builder /app/package.json ./package.json
COPY --from=builder /app/node_modules ./node_modules

EXPOSE 4000

CMD ["node", "dist/index.js"]
