# CineParaCiegos (`cineparaciegos.com`)

Portal público de streaming de películas y cortometrajes audiodescritos con estética oscura estilo **Netflix / PelisMaster / Flixcorn**, **100% accesible** para lectores de pantalla (NVDA, JAWS, VoiceOver) y navegación por teclado.

## Características principales

- **Sistema de diseño oscuro**: `--bg: #141414`, `--bg-2: #1f1f1f`, `--bg-3: #2c2c2c`, `--primary: #e50914`, `--secondary: #f5c518`.
- **Consulta pública segura en Cloud Firestore (`audescai-tech`)**: filtra estrictamente la colección `catalogo_peliculas` con `where("publicada", "==", true)`.
- **Hero Banner + Filas por Género + Buscador en vivo**: búsqueda instantánea por título o género y píldoras rápidas de filtrado.
- **Reproductor de audio fijo inferior estilo Plyr / PelisMaster**:
  - Portada miniatura, título, Play/Pausa, `-15s` / `+15s`, barra de progreso roja (`#e50914`) y control de volumen deslizable rojo con `--value` dinámico y atributos ARIA (`role="slider"`, `aria-label="Volumen"`, `aria-valuemin="0"`, `aria-valuemax="100"`).
  - Atajos de teclado: `Tab`, `Espacio` (Play/Pausa) y `Flechas Izquierda/Derecha` (`-15s` / `+15s`).
- **Autenticación unificada con `audescai.tech` + Panel de Administrador**:
  - Modal de inicio de sesión, registro y verificación de correo idéntico a `audescai.tech`.
  - Al iniciar sesión con cuenta Admin (`editor.online.latam@gmail.com` o `role == "admin"`), habilita la subida, edición y eliminación directa de películas (con conversión automática de portadas a WebP, autodetección de duración MP3 y soporte para Firebase Storage o URLs de `api.audescai.tech`).
- **Despliegue ligero en Coolify**: contenedor `nginx:alpine` en el puerto `80` (`/healthz`).

## Esquema de `catalogo_peliculas` en Cloud Firestore

```json
{
  "publicada": true,
  "titulo": "Nombre de la película",
  "sinopsis": "Sinopsis accesible...",
  "genero": "Drama",
  "duracion": "1 h 42 min",
  "audio_url": "https://api.audescai.tech/.../audio.mp3",
  "portada_url": "https://.../portada.webp",
  "fecha_publicacion": "Timestamp"
}
```
