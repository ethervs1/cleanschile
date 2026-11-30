# Pendientes: dominio, reseñas de Google y SEO

Guía paso a paso para terminar de mover **www.cleanschile.cl** a GitHub Pages, activar las reseñas automáticas de Google y dejar el SEO funcionando.

Orden recomendado: **1 → 2 → 3 → 4**.

---

## 1. Traer el dominio a GitHub Pages

### Situación actual (revisada el 2026-11-30)
- El sitio está en **Vercel**, y el **DNS del dominio también está en Vercel** (nameservers `ns1.vercel-dns.com` y `ns2.vercel-dns.com`). Probablemente en la cuenta de Fixday.
- `cleanschile.cl` y `www.cleanschile.cl` muestran el mismo sitio sin redirigir uno al otro, lo que Google ve como contenido duplicado. Con GitHub Pages queda arreglado: `cleanschile.cl` redirige a `www`.
- ⚠️ **El dominio no tiene registros MX**, o sea, **`contacto@cleanschile.cl` probablemente no recibe correos**. Hay que revisarlo aparte (ver el final de esta sección).

### Qué se necesita
- Acceso a la cuenta de **NIC Chile** del titular del dominio (https://www.nic.cl), o bien acceso al panel DNS de Vercel donde está hoy.
- El repositorio del sitio publicado en GitHub.

### Pasos
1. **Publicar el sitio en GitHub Pages**
   - Sube el repo a GitHub.
   - Ve a **Settings → Pages → Deploy from a branch → `main` / `(root)`**.
   - Crea en la raíz del repo un archivo `CNAME` con una sola línea: `www.cleanschile.cl`. Se sacó a propósito para usar primero la URL por defecto de GitHub (`ethervs1.github.io/cleanschile`).
   - En la misma pantalla, en **Custom domain**, ingresa `www.cleanschile.cl` y guarda.

2. **Verificar el dominio en GitHub.** Esto evita que otra persona pueda usar tu dominio en su propio GitHub Pages.
   - Ve a la foto de perfil → **Settings → Pages → Add a domain**.
   - GitHub te da un registro TXT para agregar al DNS.

3. **Elegir dónde queda el DNS.** Tienes dos opciones:
   - **A) Mantenerlo en Vercel:** solo si tienes acceso a esa cuenta. Cambias los registros ahí.
   - **B) Moverlo a otro proveedor (recomendado):** así no dependes de Vercel ni de Fixday. Cloudflare (gratis) o el DNS de NIC Chile sirven.
     - Creas la zona en el proveedor nuevo con los registros del paso 4.
     - Después, en NIC Chile, cambias los nameservers del dominio a los del proveedor nuevo.

4. **Registros DNS para GitHub Pages**

   | Tipo | Nombre | Valor |
   |---|---|---|
   | A | `@` | `185.199.108.153` |
   | A | `@` | `185.199.109.153` |
   | A | `@` | `185.199.110.153` |
   | A | `@` | `185.199.111.153` |
   | AAAA | `@` | `2606:50c0:8000::153` |
   | AAAA | `@` | `2606:50c0:8001::153` |
   | AAAA | `@` | `2606:50c0:8002::153` |
   | AAAA | `@` | `2606:50c0:8003::153` |
   | CNAME | `www` | `<tu-usuario-github>.github.io` |
   | TXT | (el que entrega GitHub en el paso 2) | (valor de verificación) |

   Antes de cambiar nada, confirma estos valores en la [documentación oficial de GitHub](https://docs.github.com/es/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site).

5. **Esperar y activar HTTPS**
   - El cambio de DNS tarda de minutos a 24 horas.
   - Cuando GitHub muestre el dominio como verificado, marca **Enforce HTTPS** en Settings → Pages.

6. **Probar y cerrar Vercel**
   - Revisa que funcionen:
     - https://www.cleanschile.cl
     - https://www.cleanschile.cl/sellado-ceramico
     - https://cleanschile.cl (debe redirigir a `www`)
   - Recién entonces pide que eliminen el proyecto o el dominio en Vercel.

> **SEO:** las URLs quedan idénticas a las de hoy (`/` y `/sellado-ceramico`), así que no se pierde posicionamiento con el cambio.

### Correo `contacto@cleanschile.cl`
Sin registros MX el correo no llega. Si quieres que funcione:
- **Correo completo:** Google Workspace o Zoho Mail (este tiene un plan gratis). Te dan los registros MX para agregar en el DNS.
- **Solo reenvío a un Gmail:** ImprovMX o el reenvío de Cloudflare (gratis).

Mientras tanto, el sitio sigue mostrando ese email. Conviene arreglarlo o reemplazarlo en `data/contenido.json`.

---

## 2. Reseñas de Google automáticas

**La idea:** una vez al día, GitHub consulta a Google las reseñas del negocio y actualiza `data/reviews.json`. Hoy ese archivo es una copia manual del 2026-11-30.

### Paso 1: crear la API key (~10 min)
1. Entra a https://console.cloud.google.com con la cuenta de Google del negocio.
2. Crea un proyecto, por ejemplo "cleanschile-web".
3. Activa la facturación. Google pide tarjeta, pero con una consulta diaria (~30 al mes) se queda dentro del uso gratuito mensual. Revisa la tabla de precios vigente al activarla.
4. Busca **"Places API (New)"** y presiona **Habilitar**.
5. Ve a **Credenciales → Crear credenciales → Clave de API**.
6. Edita la clave y en **Restricciones de API** deja solo **Places API (New)**.

### Paso 2: obtener el Place ID (~2 min)
1. Entra a https://developers.google.com/maps/documentation/places/web-service/place-id
2. Busca "Cleanschile Detailing Car" en el mapa.
3. Copia el código (empieza con `ChIJ...`).

### Paso 3: guardarlos en GitHub (~2 min)
En el repo: **Settings → Secrets and variables → Actions → New repository secret**:
- `GOOGLE_PLACES_KEY`: la clave del paso 1.
- `GOOGLE_PLACE_ID`: el código del paso 2.

Quedan cifrados y no aparecen en el sitio.

### Paso 4: la GitHub Action
Pendiente de programar. Cuando estén los secrets, se agrega `.github/workflows/reviews.yml`, que una vez al día:
1. Consulta la API de Places.
2. Escribe `data/reviews.json` con el mismo formato de hoy.
3. Hace commit solo si hubo cambios.

**Atajo posible:** el sitio actual ya consulta las reseñas, así que Fixday tiene una key y el Place ID. Se los puedes pedir y te saltas los pasos 1 y 2.

> La API de Google entrega como máximo **5 reseñas** (elegidas por Google) más la calificación promedio y el total.

---

## 3. SEO: lo que ya está en el sitio

- **Título y descripción** propios en cada página.
- **URL canónica** (`<link rel="canonical">`): le dice a Google cuál es la dirección oficial de cada página.
- **Open Graph y Twitter Card:** vista previa con imagen al compartir en WhatsApp, Facebook, etc.
- **Datos estructurados (JSON-LD):**
  - Inicio: `AutoRepair` (negocio local) con dirección, horario, teléfono, redes y rango de precios.
  - Sellado Cerámico: `Service` con los precios de los packs, más `FAQPage` con las preguntas frecuentes.
- **`sitemap.xml`:** lista de páginas para Google.
- **`robots.txt`:** permite indexar todo y apunta al sitemap.
- **Sitio rápido y adaptado a móvil:** Google lo premia.
- **Textos principales en el HTML** (no solo generados por JS), así Google los lee de inmediato.

Se pueden validar en https://search.google.com/test/rich-results y https://validator.schema.org.

### Cada vez que se agregue una página nueva
1. Agrégala a `sitemap.xml` y actualiza `<lastmod>`.
2. Ponle su propio `<title>`, `<meta name="description">` y `<link rel="canonical">`.

---

## 4. SEO: lo que hay que hacer en cuentas de Google

### Google Search Console (obligatorio, gratis)
1. Entra a https://search.google.com/search-console
2. Agrega una propiedad de tipo **Dominio** con `cleanschile.cl`.
3. Verifícala con el **registro TXT** que te entrega, en el mismo DNS del paso 1.
4. En **Sitemaps**, envía `https://www.cleanschile.cl/sitemap.xml`.
5. Revisa cada tanto las búsquedas con las que apareces y si hay errores.

### Perfil de Empresa en Google / Google Maps (lo más importante para un taller local)
Entra a https://business.google.com y revisa:
- Que el **sitio web** sea `https://www.cleanschile.cl`.
- Horario, teléfono, dirección y categoría (por ejemplo "Servicio de detallado de autos").
- **Fotos** recientes de trabajos. Mientras más y más actuales, mejor.
- Responder las reseñas: Google lo valora.

Pedir reseñas a cada cliente satisfecho es lo que más mueve el posicionamiento local.

### Google Analytics (opcional)
Sirve para ver cuántas visitas llegan y de dónde. Se crea una propiedad GA4 en https://analytics.google.com y se agrega su fragmento de código al `<head>` de las páginas.

### Sobre las estrellas en los resultados de búsqueda
Google **no muestra estrellas** en los resultados para reseñas que el propio negocio marca en su página. Por eso no se agregaron al JSON-LD. Las estrellas aparecen igual en la ficha de Google Maps, que se alimenta de las reseñas reales.
