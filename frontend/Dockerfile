# ----------------------------------------------------
# Stage 1: Build the React application with Node.js
# ----------------------------------------------------
FROM node:20-alpine AS build

WORKDIR /app

# Copy package manifests & install dependencies
COPY package*.json ./
RUN npm install

# Copy source code
COPY . .

# Vite environment variables are embedded at build time.
# Leaving VITE_BACKEND_URL empty makes API calls relative (e.g., "/api/..."),
# allowing Nginx to reverse-proxy them to the backend container.
ARG VITE_BACKEND_URL=""
ARG VITE_PAYPAL_CLIENT_ID="AUa_FVaa_jQeuAgmm_fCQpa4SHMDZ8xnIS-T3Tjgsb7NlXDpJRXupZ81xSEP5vrmz7KgFxQALviU0vE1"

ENV VITE_BACKEND_URL=$VITE_BACKEND_URL
ENV VITE_PAYPAL_CLIENT_ID=$VITE_PAYPAL_CLIENT_ID

# Generate the production dist directory
RUN npm run build

# ----------------------------------------------------
# Stage 2: Serve the production build with Nginx
# ----------------------------------------------------
FROM nginx:alpine

# Copy custom Nginx configuration for SPA routing & reverse proxy
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Copy compiled dist from the build stage
COPY --from=build /app/dist /usr/share/nginx/html

# Expose port 80
EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]