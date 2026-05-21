FROM node:22-alpine
WORKDIR /app
COPY package.json ./
COPY src ./src
COPY web ./web
COPY tests ./tests
RUN npm test
EXPOSE 8090
CMD ["npm", "start"]
