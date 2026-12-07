# The image we are pulling
FROM node:20-alpine

# The directory we have to work in 
WORKDIR /app 

# Copy the json 
COPY package*.json /.
# Run the build
RUN npm ci --omit=dev

COPY . . 
# Port exposed 9000
EXPOSE 9000

CMD ["node" , "server.js"]