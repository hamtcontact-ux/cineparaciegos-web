# Cine para Ciegos (`cineparaciegos.com`)

Portal público, gratuito y **100% accesible** de películas y cortometrajes con audiodescripción (audio MP3 ligero + portada WebP), conectado a Firebase (`audescai-tech`).

## Características principales

- **Acceso libre sin registro**: consulta la colección pública `catalogo_peliculas` (`publicada == true`) en Cloud Firestore.
- **Accesibilidad WCAG 2.2 AAA**:
  - Compatible con lectores de pantalla (**NVDA, JAWS, VoiceOver y TalkBack**).
  - Jerarquía estricta de encabezados (`h1` → `h2` → `h3` por cada película), regiones ARIA (`banner`, `search`, `main`, `contentinfo`) y avisos dinámicos con `aria-live="polite"`.
  - Alto contraste (modo oscuro y modo claro conmutables + soporte `forced-colors` de Windows), navegación íntegra por teclado y enlaces de salto rápido (*skip links*).
  - Reproductor HTML5 nativo (`<audio controls preload="metadata">`) con pausa automática de otros reproductores activos.
- **Integración con Creadores**: enlace directo en cabecera a [audescai.tech](https://audescai.tech) e inicio de sesión opcional con Firebase Auth.
- **Despliegue ultraligero para Coolify**: contenedor `nginx:alpine` en el **puerto 80** (`healthcheck` en `/healthz`).

## Estructura del proyecto

- `index.html`: estructura semántica accesible.
- `styles.css`: diseño responsive y alto contraste sin dependencias externas.
- `app.js`: Firebase v10+ modular (Firestore + Auth) y buscador instantáneo por título.
- `Dockerfile` y `nginx.conf`: imagen estática lista para producción en Coolify (puerto 80).

## Esquema esperado en Firestore (`catalogo_peliculas`)

Cada documento publicado en la colección `catalogo_peliculas` debe incluir:

```json
{
  "publicada": true,
  "titulo": "Nombre de la película o cortometraje",
  "sinopsis": "Resumen accesible de la obra...",
  "duracion": "18 min",
  "portada_webp": "https://.../portada.webp",
  "audio_mp3": "https://.../audiodescripcion.mp3",
  "genero": "Cortometraje",
  "fecha_publicacion": "2026-12-17T00:00:00Z"
}
```

*(El frontend también reconoce alias habituales como `portada` / `portada_url` y `audio_url` / `mp3_url`).*

### Regla recomendada en `firestore.rules` (`audescai-tech`)

Para permitir que cualquier oyente sin cuenta lea únicamente las películas publicadas:

```javascript
match /catalogo_peliculas/{peliculaId} {
  allow read: if resource.data.publicada == true;
  allow write: if isAuthenticated(); // o isSuperAdmin() según tu flujo en audescai.tech
}
```
