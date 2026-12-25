FROM mcr.microsoft.com/playwright:v1.66.1-noble
WORKDIR /work
COPY package*.json ./
RUN npm ci
COPY . .
ENV CI=true
CMD ["npx", "playwright", "test", "--reporter=list"]
