# Videoteca CARHI · Taller de IA

Sitio estático protegido con contraseña para Vercel.

## Estructura
- `index.html` – página principal con el catálogo
- `login.html` – página de acceso
- `ver.html` – reproductor (abre cada video)
- `videos.json` – **lista de videos** (aquí agregas o quitas videos)
- `videos/` – archivos de los videos (HTML interactivo o MP4)
- `thumbs/` – miniaturas (JPG 16:9)
- `middleware.js` – protege todo el sitio con contraseña (se lee de la variable SITE_PASSWORD)

## Variables de entorno en Vercel
- `SITE_PASSWORD` = Chat2026
- `AUTH_SECRET` = cualquier texto largo y aleatorio

## Agregar un video
1. Copia el archivo a `videos/` (ej. `videos/mi-video.html` o `videos/mi-video.mp4`).
2. Copia una miniatura a `thumbs/` (opcional).
3. Agrega una entrada en `videos.json`:

```json
{
  "id": "mi-video",
  "titulo": "Título del video",
  "descripcion": "Una o dos líneas sobre el contenido.",
  "categoria": "Nivel intermedio",
  "duracion": "4 min",
  "tipo": "interactivo",
  "archivo": "/videos/mi-video.html",
  "miniatura": "/thumbs/mi-video.jpg",
  "estado": "disponible"
}
```
- `tipo`: `"interactivo"` para HTML, `"mp4"` para video normal.
- `estado`: `"disponible"` o `"proximamente"`.
- Las dos entradas "Próximamente" que vienen de ejemplo se pueden borrar.

4. Sube los cambios (GitHub o `vercel --prod`) y Vercel publica en segundos.

## Videos MP4 actuales
Copia los archivos de Drive a `videos/` con estos nombres exactos:
- `Cap_00_Chagpt.mp4` → `videos/cap-00-chatgpt.mp4`
- `Cap_01_Como usar Chatgpt.mp4` → `videos/cap-01-como-usar-chatgpt.mp4`

La miniatura y la duración se toman del propio video automáticamente.

Nota: Vercel limita cada archivo subido; para MP4 pesados conviene alojarlos en otro servicio y poner su URL https en `archivo`.
