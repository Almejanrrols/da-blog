# Almejanrrols — La página de todos los programas subidos.

Sitio estático construido con **Astro** y preparado para gestionarse con **Pages CMS** como CMS estático basado en Git.

## Estructura del proyecto

- `.pages.yml`: Configuración de **Pages CMS** (colecciones de programas, páginas, configuración del sitio y carpeta multimedia).
- `src/content.config.ts`: Esquema de Astro Content Collections sincronizado con `.pages.yml`.
- `src/content/programs/`: Fichas de programas en Markdown (`.md`) con enlaces de descarga, versión, plataformas, licencia y reseña.
- `src/content/pages/`: Páginas estáticas (por ejemplo, `acerca-de.md`).
- `src/data/settings.json`: Configuración global del sitio (título, descripción, textos de portada y pie de página).
- `public/uploads/`: Carpeta donde Pages CMS guarda las imágenes y archivos subidos (accesibles bajo `/uploads/...`).

## Conectar con Pages CMS

1. Sube estos archivos a tu repositorio en GitHub (`Almejanrrols/da-blog`, rama `main`).
2. Entra a [app.pagescms.org](https://app.pagescms.org/) e inicia sesión con tu cuenta de GitHub.
3. Selecciona el repositorio **`Almejanrrols/da-blog`**.
4. Pages CMS detectará automáticamente `.pages.yml` y mostrará las secciones **Programas**, **Páginas**, **Configuración del sitio** y la biblioteca multimedia.

## Desarrollo local

```bash
npm install
npm run dev
```

Para generar la compilación estática en `dist/`:

```bash
npm run build
```

## Despliegue en Cloudflare Pages

El proyecto está configurado para compilarse como sitio 100% estático (`output: 'static'`) y usar Node 20 (`.node-version`).

1. Sube el repositorio a GitHub (`Almejanrrols/da-blog`).
2. Entra al panel de [Cloudflare Dashboard](https://dash.cloudflare.com/) &rarr; **Workers & Pages** &rarr; **Create** &rarr; **Pages** &rarr; **Connect to Git**.
3. Selecciona el repositorio **`Almejanrrols/da-blog`**.
4. Configura los ajustes de compilación:
   - **Framework preset:** `Astro`
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
5. Haz clic en **Save and Deploy**.

Tu sitio quedará publicado en `https://da-blog.pages.dev` (o el nombre que elijas) y **se actualizará automáticamente** cada vez que publiques o edites un programa desde **Pages CMS**.

> Si conectas un dominio propio o usas otro subdominio `.pages.dev`, actualiza el campo `site` en `astro.config.mjs`.
