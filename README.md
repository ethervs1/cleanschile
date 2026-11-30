# Cleanschile — sitio web

Sitio estático (HTML + CSS + JS, sin frameworks ni build) para GitHub Pages.

## Estructura

```
index.html               Página principal
sellado-ceramico.html    Página de Sellado Cerámico
404.html                 Página de error
sitemap.xml, robots.txt  SEO (ver docs/)
docs/                    Guía de dominio, reseñas de Google y SEO
data/contenido.json      ← TEXTOS, PRECIOS, FOTOS Y CONTACTO (editar aquí)
data/reviews.json        Reseñas de Google (snapshot)
assets/css/              Estilos y fuentes
assets/js/main.js        Lógica: arma las secciones desde los JSON
assets/js/icons.js       Íconos SVG
assets/img/              Imágenes
```

## Cómo editar contenido

Todo lo que cambia seguido está en **`data/contenido.json`**:

| Qué | Dónde |
|---|---|
| Teléfono, WhatsApp, email, dirección, mapa | `contacto` |
| Horario de atención | `horario` |
| Instagram / Facebook / TikTok | `redes` |
| Frase y estadísticas del inicio | `hero` |
| Servicios (título, descripción, precio, foto, color) | `servicios` |
| Opciones del formulario | `formularioServicios` |
| Comparaciones antes/después | `antesDespues` |
| Fotos de la galería | `galeria` |
| Packs, precios y preguntas frecuentes de Sellado Cerámico | `sellado` |

Se puede editar directo en github.com (ícono ✏️ en el archivo) y en un minuto se publica.

**Cuidado con el formato JSON:** las comas entre elementos, las comillas dobles y nada de coma después del último elemento de una lista. Si el JSON queda inválido, las secciones dinámicas no cargan. Para validarlo, pégalo en <https://jsonlint.com>.

### Agregar una foto
1. Sube la imagen a `assets/img/...` (idealmente JPG de 1600–1920px de ancho y menos de 500 KB).
2. Agrega su ruta en el JSON, por ejemplo `"assets/img/trabajos/resultados/nueva.jpg"`.

Tres servicios (Pack Protección Invierno, Lavado Boutique y Detallado Motocicletas) no tienen foto (`"foto": ""`) y muestran un degradado de color. Para agregarles una, sube la imagen y pon su ruta en `foto`.

## Formulario de contacto

No hay servidor: el formulario arma el mensaje y abre **WhatsApp** con el texto listo para enviar. El número sale de `contacto.whatsapp`.

## Reseñas de Google

`data/reviews.json` es una copia manual de las reseñas, tomada el 2026-11-30. Pendiente: una GitHub Action que lo actualice a diario con la API de Google Places (requiere API key y Place ID).

## Probar en local

Los JSON se cargan con `fetch`, que **no funciona abriendo el archivo con doble clic** (`file://`). Hay que usar un servidor local:

```bash
python3 -m http.server 8000
# abrir http://localhost:8000
```

## Publicar en GitHub Pages

1. Sube el contenido de esta carpeta a un repositorio.
2. En **Settings → Pages**, elige **Deploy from a branch → `main` / `(root)`**.
3. URL por defecto: https://ethervs1.github.io/cleanschile/
4. Dominio propio `www.cleanschile.cl`: ver la guía paso a paso en [`docs/google-resenas-seo-dominio.md`](docs/google-resenas-seo-dominio.md).
