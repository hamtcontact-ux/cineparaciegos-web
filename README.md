# CineParaCiegos (`cineparaciegos.com`)

Catálogo público de películas accesibles, publicado en el VPS con Coolify y conectado al proyecto Firebase `audescai-tech`.

## Sitio público

- Consulta `catalogo_peliculas` en Firestore filtrando siempre `publicada == true`.
- Las portadas, videos y audios se sirven desde `api.audescai.tech`, con archivos persistentes en el VPS.
- El reproductor admite dos formatos:
  - **Video:** MP4 optimizado con su audio original. Si el documento tiene `ad_track_url`, la pista MP3 sincronizada empieza activada y el espectador puede desactivarla o reactivarla.
  - **Solo audio:** MP3 mezclado con el audio original y la audiodescripción.

## Panel de superadministrador

El botón **Entrar** permite iniciar sesión con la cuenta superadmin `editor.online.latam@gmail.com`. Después de autenticarla, el panel permite:

- Agregar y publicar una película como video MP4, con una pista AD MP3 opcional, o como audio MP3 mezclado.
- Subir medios por fragmentos al endpoint `POST /api/admin/catalogo/upload-directo-chunk`; el backend optimiza el video y las portadas.
- Revisar solicitudes enviadas por colaboradores, publicarlas como video o audio, o rechazarlas.
- Agregar y eliminar perfiles del equipo.

La escritura del catálogo se restringe a superadmin mediante las reglas de Firestore. El panel también envía el token Firebase a los endpoints de administración, que vuelven a validar la identidad en el backend.

## Esquema de `catalogo_peliculas`

Video con pista de audiodescripción separada, activada por defecto y conmutable por el espectador:

```json
{
  "publicada": true,
  "tipo_medio": "video",
  "titulo": "Nombre de la película",
  "sinopsis": "Sinopsis accesible...",
  "genero": "Drama",
  "video_url": "https://api.audescai.tech/api/catalogo/media/ID.mp4",
  "ad_track_url": "https://api.audescai.tech/api/catalogo/media/ID.mp3",
  "tiene_ad_separada": true,
  "portada_url": "https://api.audescai.tech/api/catalogo/media/ID.webp"
}
```

Para una película solo de audio, se publica `tipo_medio: "audio"` y `audio_url` debe apuntar al MP3 mezclado; `video_url` y `ad_track_url` quedan vacíos.

## Despliegue

El contenedor nginx sirve los archivos estáticos en el puerto 80. Coolify administra el servicio `WEB_CINEPARACIEGOS`.
