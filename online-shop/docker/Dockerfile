# Start from Linux that already has Node.js 24
FROM node:24-slim

# Work inside the /app folder
WORKDIR /app

# Install pnpm, the same as on the laptop and in CI
RUN npm install -g pnpm@10

# Copy the package lists and install the packages
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile

# Copy the rest of our code
COPY . .

# Make the Prisma client and build the app into dist/
RUN pnpm exec prisma generate && pnpm build

# The app listens on port 3000
EXPOSE 3000

# When the container starts: build the tables, then start the app
CMD ["sh", "-c", "pnpm exec prisma migrate deploy && node dist/main"]