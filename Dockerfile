# Stage 1: Build the application
FROM node:20 as builder

WORKDIR /app

# Copy package files and install dependencies
COPY package.json package-lock.json* ./
RUN npm ci

# Copy the rest of the application source code
COPY . .

# Build the application
RUN npm run build

# Stage 2: Production image
FROM node:20-slim

WORKDIR /app

# Copy the bundled app from the builder stage
COPY --from=builder /app/build ./build
COPY --from=builder /app/package.json ./package.json
COPY --from=builder /app/node_modules ./node_modules


# Expose the port the app will run on
# The node adapter for SvelteKit uses the PORT env var
ENV PORT=${PORT:-3000}
EXPOSE ${PORT}

# The start command from package.json is "node build"
CMD [ "node", "build" ]
