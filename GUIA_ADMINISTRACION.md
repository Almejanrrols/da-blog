# Guía completa de administración (Pages CMS + Cloudflare Pages)

Esta guía explica cómo administrar todo el contenido de tu sitio web sin tocar código, directamente desde **Pages CMS**.

---

## 1. Entrar al panel de administración

1. Ve a [app.pagescms.org](https://app.pagescms.org/).
2. Inicia sesión con tu cuenta de GitHub.
3. Selecciona tu repositorio **`Almejanrrols/da-blog`**.

> Cada vez que guardas un cambio en Pages CMS, se crea automáticamente un commit en GitHub y **Cloudflare Pages** reconstruye y actualiza tu web en ~1 minuto.

---

## 2. Cómo crear una entrada nueva de un programa

1. En el menú lateral izquierdo de Pages CMS, haz clic en **Programas**.
2. Pulsa el botón **Add an entry** (o **New**).
3. Rellena los campos del formulario:
   - **Nombre del programa**: El título (ej. `OBS Studio`). Este nombre también genera la URL: `/programas/obs-studio`.
   - **Descripción corta**: Resumen breve de 1 o 2 líneas para la tarjeta del catálogo.
   - **Versión**: Número de versión actual (ej. `31.0.0`).
   - **Categoría**: Elige una de la lista (`Utilidades`, `Diseño y Multimedia`, `Desarrollo`, `Productividad`, `Seguridad`, `Internet`, `Juegos`).
   - **Plataformas compatibles**: Selecciona una o varias (`Windows`, `macOS`, `Linux`, `Android`, `Web`).
   - **Licencia**: `Gratuito`, `Código Abierto`, `Freemium` o `De pago`.
   - **Tamaño del archivo**, **Desarrollador** y **Sitio web oficial**: Opcionales, aparecen en la tabla de ficha técnica.
   - **Imagen del programa (.webp)**: Obligatorio. Haz clic para subir o elegir una imagen en formato `.webp` (se guardará en `public/uploads/` y aparecerá en la tarjeta del catálogo y en la ficha).
   - **Video de YouTube**: Obligatorio. Pega la URL normal del video (`youtube.com/watch?v=…` o `youtu.be/…`, también acepta `&t=90s` para empezar en un segundo concreto). Se muestra embebido debajo de los enlaces de descarga y **no se reproduce hasta que el visitante pulsa play**.
   - **Fecha de publicación**: Fecha del post (sirve para ordenar del más reciente al más antiguo).
   - **Destacado en portada**: Si lo activas, el programa aparece primero en el catálogo con la etiqueta `Destacado`.
   - **Borrador (oculto)**: Si lo activas, el archivo se guarda en GitHub pero **no se publica** en la web hasta que lo desactives.
4. **Enlaces de descarga**:
   - Haz clic en **Add item** dentro de `Enlaces de descarga`.
   - Rellena **Etiqueta** (ej. `Instalador Windows 64-bit`), **Plataforma de descarga** (MediaFire, Mega, Google Drive, Dropbox, OneDrive, Directo u Otro), **Sistema o formato** (Windows, macOS, Linux, Android, Portable u Otro) y **Enlace de descarga** (el enlace corto, p. ej. `bit.ly`, que redirige al archivo en esa plataforma). La etiqueta, la plataforma de descarga, el sistema y el enlace son obligatorios.
   - Opcionalmente añade el **SHA-256**.
   - Puedes añadir tantos enlaces como necesites; la ficha y la tarjeta muestran cada uno con la marca de su plataforma y el botón de descarga.
5. **Reseña e instrucciones**: Escribe el texto largo del post con formato (títulos, listas, negritas, bloques de código).
6. Pulsa **Save** arriba a la derecha.

---

## 3. Cómo renombrar o crear una sección de la página (ej. «Acerca de»)

Una sección tiene **dos partes**: el texto que aparece en el menú superior y la página en sí. Ambas se editan desde Pages CMS:

### A) Renombrar el texto del menú superior
1. En el menú lateral de Pages CMS, entra a **Configuración del sitio**.
2. Baja hasta **Secciones del menú superior**.
3. Busca el elemento `Acerca de (/acerca-de)` y cambia **Nombre visible** (por ejemplo, a `Sobre mí` o `Información`).
4. Pulsa **Save**. El enlace del menú superior cambiará inmediatamente, manteniendo la URL `/acerca-de`.

### B) Renombrar el título y contenido de la página
1. En el menú lateral de Pages CMS, entra a **Páginas**.
2. Abre **Acerca de**.
3. Cambia el **Título** y el **Contenido** y pulsa **Save**.

### C) Crear una sección nueva o cambiar la URL `/acerca-de`
1. Ve a **Páginas** → **Add an entry**.
2. Pon el **Título** (por ejemplo, `Preguntas frecuentes`). Al guardar, Pages CMS creará `src/content/pages/preguntas-frecuentes.md` y la página existirá en `/preguntas-frecuentes`.
3. Luego ve a **Configuración del sitio** → **Secciones del menú superior** → **Add item**:
   - **Nombre visible**: `FAQ`
   - **Ruta**: `/preguntas-frecuentes`
4. Pulsa **Save**.

*(Si quieres eliminar `/acerca-de` y usar otra URL como `/info`, crea la nueva página, actualiza la ruta en `Secciones del menú superior` y borra la entrada antigua en `Páginas`.)*

---

## 4. Cómo editar la marca, portada y vínculos del footer (YouTube, etc.)

Todo esto se controla desde **Configuración del sitio** en Pages CMS:

- **Marca en cabecera**: Por defecto `Almejanrrols` (texto de la cabecera).
- **Tamaño del texto de cabecera** y **Tamaño del texto de las secciones**: Ajustan el tamaño en píxeles de la marca y del menú.
- **Tipografía del título de la cabecera**: Elige entre `Inter` (limpia y neutra) y `Anton` (titular condensado con más impacto). La fuente se carga automáticamente desde Google Fonts.
- **Título de la cabecera en MAYÚSCULAS**: Actívalo para mostrar la marca completamente en mayúsculas, o desactívalo para respetar las minúsculas tal como la escribes.
- **Título del sitio** y **Descripción del sitio (SEO)**: Título de la pestaña del navegador y descripción para buscadores.
- **Título de la portada** y **Subtítulo de la portada**: El encabezado principal de la página de inicio.
- **Texto del pie de página**: Texto pequeño a la izquierda del footer.
- **Enlaces del pie de página**:
  - Pulsa **Add item** para añadir cualquier enlace externo (por ejemplo `YouTube`, `GitHub`, `Discord`, `X`).
  - Escribe el **Nombre** y la **URL** completa (ej. `https://www.youtube.com/@TuCanal`).
  - Pulsa **Save**.

---

## 5. Tipografías del sitio

El sitio usa **Inter** como tipografía principal en toda la interfaz (menú, textos, botones y títulos), cargada desde **Google Fonts** con `display=swap`. Es la opción por defecto y la que mejor equilibra legibilidad y personalidad.

El **título de la cabecera** (el nombre de la marca, arriba a la izquierda) se puede cambiar en **Configuración del sitio** → **Tipografía del título de la cabecera** entre:

- **Inter**: limpia y neutra, la opción por defecto.
- **Anton**: titular condensado, con más impacto visual.

La fuente elegida se carga automáticamente desde Google Fonts. Además, con **Título de la cabecera en MAYÚSCULAS** puedes alternar entre mostrar la marca en mayúsculas o tal como la escribes; el espaciado entre letras se ajusta automáticamente para cada caso.

Si quieres un toque distinto solo en los títulos de las entradas, puedes cambiar en **Configuración del sitio** → **Tipografía de los títulos de las entradas** a `Sistema (Apple SF Pro)`, `Anton`, `Space Grotesk`, `Outfit` o `JetBrains Mono`. `Sistema` usa la fuente del dispositivo; el resto se carga automáticamente desde Google Fonts. El resto de la interfaz mantiene siempre **Inter**.

## 6. Iconografía

Todos los iconos de la interfaz son de **Tabler Icons** (licencia MIT) y se guardan como SVG en `public/icons/`. Se muestran con `src/components/Icon.astro` mediante una máscara CSS: heredan el color del texto y se ajustan por contexto con las clases `.ico-*`.

- Trazo uniforme de 1,5 px sobre un lienzo de 24 × 24.
- Iconos de contorno para la interfaz. Los estados seleccionados se resuelven con superficie y color, no con iconos rellenos.
- No se añaden otras librerías ni se usan emojis como iconos.
- El aviso de licencia de Tabler se conserva en `public/icons/LICENSE`.
