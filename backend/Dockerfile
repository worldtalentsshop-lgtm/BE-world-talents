FROM node:18-alpine

WORKDIR /app

# Install dumb-init, netcat for database waiting, wget for healthcheck, and mysql-client for migrations
RUN apk add --no-cache dumb-init netcat-openbsd wget mysql-client

# Copy package.json
COPY package.json ./

# Install dependencies (this will create package-lock.json)
RUN npm install

# Copy source code
COPY . .

# Make scripts executable
RUN chmod +x start.sh check-external-id.sh validate-env.js

# Create non-root user and change ownership
RUN addgroup -g 1001 -S nodejs && \
    adduser -S nodejs -u 1001 && \
    chown -R nodejs:nodejs /app

# Switch to non-root user
USER nodejs

# Expose port
EXPOSE 3001

# Use dumb-init to start the application with our custom script
ENTRYPOINT ["dumb-init", "--"]
CMD ["./start.sh"]
