FROM node:18-bullseye-slim

# Install Chromium and all system dependencies for Puppeteer
RUN apt-get update && apt-get install -y \
    chromium \
    fonts-freefont-ttf \
    fonts-noto-color-emoji \
    ca-certificates \
    --no-install-recommends \
    && apt-get clean \
    && rm -rf /var/lib/apt/lists/*

# Tell Puppeteer to use installed Chromium instead of downloading its own
ENV PUPPETEER_SKIP_CHROMIUM_DOWNLOAD=true
ENV PUPPETEER_EXECUTABLE_PATH=/usr/bin/chromium

WORKDIR /app

# Copy package files first (for Docker layer cache efficiency)
COPY package*.json ./
RUN npm ci --production

# Copy the bot source code
COPY . .

EXPOSE 3000

CMD ["node", "bot.js"]
