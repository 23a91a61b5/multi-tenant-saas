# Use Node.js as the base
FROM node:18-alpine

# MANDATORY: Install curl for the health check endpoint verification
RUN apk add --no-cache curl

# Set the working directory inside the container
WORKDIR /app

# Copy package files and install dependencies
COPY package*.json ./
RUN npm install

# Copy everything else from the backend folder to the container
COPY . .

# Expose the mandatory port 5000
EXPOSE 5000

# Start the server using the standard start command
CMD ["sh", "-c", "node src/seed.js && node src/app.js"]