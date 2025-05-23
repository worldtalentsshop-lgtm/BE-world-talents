FROM node:18-alpine

WORKDIR /app

# Install dumb-init to handle signals properly
RUN apk add --no-cache dumb-init

# Copy package.json
COPY package.json ./

# Install dependencies (this will create package-lock.json)
RUN npm install

# Copy source code
COPY . .

# Create non-root user and change ownership
RUN addgroup -g 1001 -S nodejs && \
    adduser -S nodejs -u 1001 && \
    chown -R nodejs:nodejs /app

# Switch to non-root user
USER nodejs

# Expose port
EXPOSE 3001

# Use dumb-init to start the application
ENTRYPOINT ["dumb-init", "--"]
CMD ["node", "src/index.js"]
