# Usamos una versión ligera de Node.js
FROM node:18.19-alpine

# Configurar el directorio de trabajo
WORKDIR /app

# Copiar package.json e instalar dependencias
COPY package*.json ./
RUN npm install

# Copiar el resto del código de Yuki Studio
COPY . .

# Exponer el puerto (asumo 3001, cámbialo si usas otro)
EXPOSE 3001

# Iniciar Yuki Studio
CMD ["node", "yuki_server.js"]