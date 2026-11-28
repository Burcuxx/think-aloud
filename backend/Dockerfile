# Strapi in development mode (the Content-Type Builder only works in this mode).
FROM node:22-alpine
WORKDIR /opt/app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
ENV STRAPI_TELEMETRY_DISABLED=true
EXPOSE 1337
CMD ["npm", "run", "develop"]
