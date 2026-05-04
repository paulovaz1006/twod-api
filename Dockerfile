FROM node:20-alpine

# Diretório de trabalho
WORKDIR /app

# Copia apenas os arquivos de dependência (cache)
COPY package*.json ./

# Instala dependências
RUN npm install

# Copia o restante do projeto
COPY . .

# Expõe a porta da aplicação
EXPOSE 8080

# Comando de inicialização (JSON válido)
CMD ["npm", "run", "start:dev"]
