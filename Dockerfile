FROM node:22-alpine
WORKDIR /app

COPY package*.json ./
RUN npm ci --omit=dev

COPY index.js db.js mongo.js validation.js securite.js ./
COPY routes ./routes
COPY scripts ./scripts

EXPOSE 3001
CMD ["node", "index.js"]