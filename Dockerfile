# Use Node.js 20
FROM node:20.17.0

# Set working directory
WORKDIR /PrototypeMindSafari/PrototypeLocal

# Copy all files into container
COPY . .

# Move into API folder
WORKDIR /PrototypeMindSafari/PrototypeLocal/api

# Install only what's needed (bcrypt no longer necessary)
RUN npm install

# Expose API server port
EXPOSE 8080

# Start the server
CMD ["node", "server.js"]
