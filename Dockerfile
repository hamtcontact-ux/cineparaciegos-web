FROM nginx:alpine

# Limpiar archivos por defecto de Nginx
RUN rm -rf /usr/share/nginx/html/*

# Configuración ligera con UTF-8, compresión gzip y healthcheck /healthz en puerto 80
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Copiar archivos estáticos del portal accesible
COPY index.html styles.css app.js /usr/share/nginx/html/

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
