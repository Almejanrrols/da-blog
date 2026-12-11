# 004 — Las portadas compartidas aterrizan sin popping

- **Status**: DONE (código aplicado; build/feel-check pendiente por falta de Node en el entorno)
- **Commit**: e909a8f (HEAD actual; la auditoría original partió de `2518e18`)
- **Severity**: HIGH
- **Category**: Física / Cohesión
- **Estimated scope**: 7 archivos (3 páginas Astro, `global.css`, `fx.css`, `fx-extra.ts`, `BaseLayout.astro`), ~75 líneas

## Problema

Al pasar de Inicio a Programas, o al entrar y salir de una ficha, la portada
vuela hasta su nueva caja pero el marco de destino se ve por encima de la
imagen y, en el último frame, la portada salta. Son tres causas que se suman:

1. **El elemento compartido es la imagen, no el marco recortado.**
   `transition:name` está en el `<img>`, mientras que el `overflow: hidden` y
   el `border-radius` viven en el wrapper (`.card-thumb-wrap`,
   `.spotlight-media`, `.cover-wrap`). La captura de la imagen es un rectángulo
   sin recorte: durante el vuelo tapa las esquinas y el borde del marco, y al
   terminar desaparece y el recorte real aparece de golpe.
2. **Astro funde las dos capturas.** `transition:name` sin
   `transition:animate` hace que Astro inyecte un `astroFadeOut`/`astroFadeIn`
   de 180 ms sobre `::view-transition-old/new(<nombre>)`. Durante ese fundido la
   portada queda semitransparente y se ve el marco de la página nueva a través
   de ella; además el zoom de `:hover` solo está en la captura de origen, así
   que los dos encuadres no coinciden y la imagen se dobla.
3. **La página nueva se captura a medio entrar.** `.card`, `.spotlight` y
   `.download-item` tienen animaciones de entrada con `animation-delay` y
   `animation-fill-mode: backwards`: en el momento de la captura están en
   `opacity: 0` y desplazadas. `<main>` además se mueve 10 px con
   `fx-page-in`. El grupo de la portada vuela hacia esa posición provisional;
   cuando la página viva termina de asentarse, la portada ya no coincide y
   salta.

`src/pages/programas/index.astro:74-85` — actual (Inicio repite el mismo patrón
en `src/pages/index.astro:71-80` y `:107-118`, y la ficha en
`src/pages/programas/[id].astro:72-84`):

```astro
<div class="card-thumb-wrap">
  <img
    src={program.data.cover}
    alt={program.data.title}
    class="card-thumb"
    loading={index < 3 ? 'eager' : 'lazy'}
    decoding="async"
    width="640"
    height="360"
    transition:name={`program-cover-${program.id}`}
  />
</div>
```

`src/styles/global.css:444-456` y `:551-563` — los marcos recortan fuera del
elemento compartido:

```css
.spotlight-media {
  position: relative;
  min-height: 100%;
  overflow: hidden;
  background: var(--surface-subtle);
}

.card-thumb-wrap {
  position: relative;
  aspect-ratio: 16 / 9;
  overflow: hidden;
  background: var(--surface-subtle);
}
```

`src/styles/global.css:1290-1302` — el zoom de hover solo existe en el origen:

```css
@media (hover: hover) and (pointer: fine) {
  .card:hover .card-thumb {
    transform: scale(1.045);
  }

  .spotlight:hover .spotlight-media img {
    transform: scale(1.03);
  }
}
```

`src/styles/fx.css:41-88` y `:122-127` — las entradas que la captura
encuentra a medias:

```css
.spotlight {
  animation: fx-enter 0.55s var(--ease-out) 120ms backwards;
}

.card {
  animation: fx-card-in 0.5s var(--ease-out) backwards;
}

.download-item {
  animation: fx-enter 0.42s var(--ease-out) backwards;
  animation-delay: min(calc(var(--i, 0) * 55ms), 330ms);
}

@keyframes fx-page-in {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
}
```

## Target

El elemento compartido pasa a ser el **marco recortado**, no la imagen:

- El nombre de la transición se declara en el wrapper con el atributo `style`
  (`view-transition-name`), no con `transition:name`. El navegador empareja por
  el valor calculado del nombre, así que sigue funcionando entre páginas, pero
  Astro ya no inyecta su fundido de 180 ms y el plan controla las dos capturas.
- El wrapper lleva su propio `border-radius` (igual al recorte interior que ya
  le aplica la tarjeta/spotlight) para que la captura independiente conserve
  las esquinas. En la página viva el resultado es idéntico: el radio coincide
  con el que ya recortaba el contenedor.
- La captura de origen se queda opaca y quieta debajo. La de destino, que trae
  el encuadre final, entra en el último 40 % del morph, cuando el grupo ya casi
  no se mueve. Así no hay doble exposición ni transparencia sobre el marco. Las
  capturas sin pareja (una portada que solo existe en una de las dos páginas)
  no esperan: entran o salen con el fundido general de la página.
- Antes de capturar el origen se neutraliza el zoom de hover (`transform:
  none; transition: none`) para que los dos encuadres coincidan. En la página
  de destino, el hover vuelve a su transición normal.
- En las páginas a las que se llega por el router no se repite la entrada
  escalonada: el estado nuevo se captura ya asentado. Una recarga completa
  (F5) conserva las entradas.
- La página nueva se funde sin desplazarse, para que los marcos no se muevan
  por separado de las portadas compartidas.

### Marcado

`src/pages/index.astro` — el nombre pasa de la imagen al wrapper del spotlight
y de la tarjeta. Objetivo:

```astro
{spotlight.data.cover && (
  <div
    class="spotlight-media"
    style={`view-transition-name: program-cover-${spotlight.id}`}
  >
    <img
      src={spotlight.data.cover}
      alt={spotlight.data.title}
      loading="eager"
      decoding="async"
      width="1280"
      height="720"
    />
  </div>
)}
```

```astro
{program.data.cover && (
  <div
    class="card-thumb-wrap"
    style={`view-transition-name: program-cover-${program.id}`}
  >
    <img
      src={program.data.cover}
      alt={program.data.title}
      class="card-thumb"
      loading={index < 2 ? 'eager' : 'lazy'}
      decoding="async"
      width="640"
      height="360"
    />
  </div>
)}
```

`src/pages/programas/index.astro` — mismo cambio en la rejilla:

```astro
{program.data.cover && (
  <div
    class="card-thumb-wrap"
    style={`view-transition-name: program-cover-${program.id}`}
  >
    <img
      src={program.data.cover}
      alt={program.data.title}
      class="card-thumb"
      loading={index < 3 ? 'eager' : 'lazy'}
      decoding="async"
      width="640"
      height="360"
    />
  </div>
)}
```

`src/pages/programas/[id].astro` — mismo cambio en la portada de la ficha:

```astro
{data.cover && (
  <div class="cover-wrap" style={`view-transition-name: program-cover-${program.id}`}>
    <img
      src={data.cover}
      alt={data.title}
      class="cover-image"
      loading="eager"
      decoding="async"
      fetchpriority="high"
      width="1280"
      height="720"
    />
  </div>
)}
```

Los nombres de los títulos (`program-title-*`) no se tocan y siguen usando
`transition:name`.

### `src/styles/global.css`

Añadir el radio del marco compartido. En `.spotlight-media` (línea 444), el
radio interior coincide con el `22px` de `.spotlight` menos su borde de 1 px.
En `.card-thumb-wrap` (línea 551), con el `--radius` de `.card` menos 1 px:

```css
.spotlight-media {
  position: relative;
  min-height: 100%;
  overflow: hidden;
  border-radius: calc(22px - 1px) 0 0 calc(22px - 1px);
  background: var(--surface-subtle);
}

.card-thumb-wrap {
  position: relative;
  aspect-ratio: 16 / 9;
  overflow: hidden;
  border-radius: calc(var(--radius) - 1px) calc(var(--radius) - 1px) 0 0;
  background: var(--surface-subtle);
}
```

En el `@media (max-width: 820px)` donde el spotlight se apila (línea 1338),
añadir el radio de las esquinas superiores:

```css
.spotlight-media {
  aspect-ratio: 16 / 9;
  min-height: 0;
  border-radius: calc(22px - 1px) calc(22px - 1px) 0 0;
}
```

Después de `.cover-image` (línea 927), añadir la clase que comparten las tres
capturas:

```css
/* Marco compartido entre páginas: el nombre de transición vive en el elemento
   recortado y esta clase permite estilar todas las capturas a la vez. */
.spotlight-media,
.card-thumb-wrap,
.cover-wrap {
  view-transition-class: program-cover;
}
```

`.cover-wrap` ya tiene `border-radius: 18px`, no cambia.

### `src/styles/fx.css`

Sustituir `fx-page-in` (línea 122) para que la página nueva no se desplace:

```css
@keyframes fx-page-in {
  from {
    opacity: 0;
  }
}
```

Después de `fx-page-in`, añadir la transición de las portadas:

```css
/* Portadas compartidas: la captura es el marco recortado, así que el morph
   conserva esquinas y borde. El origen se queda opaco debajo; el destino, que
   trae el encuadre final, entra al final, cuando el morph ya casi no se mueve.
   `mix-blend-mode: normal` desactiva el plus-lighter del navegador: el destino
   se funde sobre el origen opaco sin sumar brillo ni dejar ver el fondo. */
@keyframes fx-cover-in {
  0%,
  60% {
    opacity: 0;
  }

  100% {
    opacity: 1;
  }
}

::view-transition-group(*.program-cover) {
  animation-duration: 0.32s;
  animation-timing-function: var(--ease-out);
}

::view-transition-old(*.program-cover),
::view-transition-new(*.program-cover) {
  width: 100%;
  height: 100%;
  object-fit: cover;
  mix-blend-mode: normal;
}

::view-transition-old(*.program-cover) {
  animation: none;
  opacity: 1;
}

::view-transition-new(*.program-cover) {
  animation: fx-cover-in 0.32s var(--ease-out) both;
}

/* Portada sin pareja: no hay morph que esperar, así que entra o sale con el
   resto de la página en lugar de quedarse invisible hasta el último tramo. */
::view-transition-old(*.program-cover):only-child {
  animation: fx-page-out 0.16s var(--ease-out) both;
}

::view-transition-new(*.program-cover):only-child {
  animation: fx-fade 0.32s var(--ease-out) both;
}

/* Antes de capturar el origen, el zoom de hover se neutraliza: si no, la
   captura sale ampliada y la de destino no, y el encuadre cambia en el aire.
   Solo se congela la imagen, no la elevación de la tarjeta. */
html.is-navigating .card:hover .card-thumb,
html.is-navigating .spotlight:hover .spotlight-media img {
  transform: none;
  transition: none;
}
```

Después del bloque de entrada de contenido (después de
`.empty-state:not([hidden])`, línea 88), añadir el apagado de entradas en las
páginas que llegan por el router:

```css
/* Las páginas que llegan por el router no repiten la entrada escalonada: la
   captura del estado nuevo debe ser la definitiva y el cruce de vistas ya
   hace de entrada. Al recargar (F5) la clase no existe y todo anima. */
html.is-navigated .home-hero > *,
html.is-navigated .home-stats,
html.is-navigated .spotlight,
html.is-navigated .card,
html.is-navigated .download-item {
  animation: none;
}
```

### `src/scripts/fx-extra.ts`

Antes del listener `astro:page-load` (línea 109), añadir:

```ts
/* ---------- Navegación entre páginas ---------- */
// Marca la navegación desde antes de que se capture el estado de origen: la
// captura de la portada sale sin el zoom de hover y coincide con la de llegada.
document.addEventListener('astro:before-preparation', () => {
  document.documentElement.classList.add('is-navigating');
});

// Las páginas a las que se llega por el router no repiten la entrada de
// contenido: la captura del estado nuevo debe ser la definitiva. Una carga
// directa (F5) no lleva la clase en <html> y conserva sus animaciones.
document.addEventListener('astro:after-swap', () => {
  document.documentElement.classList.add('is-navigated');
  document.documentElement.classList.remove('is-navigating');
});
```

Los listeners deben quedar registrados una sola vez por documento, fuera de
`astro:page-load`. `astro:before-preparation` corre antes de que el router
capture el estado viejo, así que la congelación entra en la captura.
`astro:after-swap` corre dentro del callback de actualización y antes de
capturar el estado nuevo, así que el apagado de entradas llega a tiempo y el
zoom vuelve a estar disponible en la página de destino. Astro reemplaza los
atributos de `<html>` en cada swap, por eso no sirve poner las clases antes.

Si una navegación se cancela después de `before-preparation`, la clase
`is-navigating` puede quedarse en la página actual hasta la siguiente
navegación; solo implica que el zoom de hover no responde mientras tanto, y la
siguiente navegación la retira.

### `src/layouts/BaseLayout.astro`

Actualizar el comentario de `pageAnim` (línea 83) para que no describa un
desplazamiento que ya no existe:

```js
// Transición de página sobria: solo fundido. El desplazamiento movía el marco
// de destino por separado de la portada compartida.
```

No cambies las duraciones ni las curvas de `pageAnim` en este plan.

## Convenciones del repo

- El único token de easing es `--ease-out` (`src/styles/global.css:35`); el
  morph lo reutiliza. Los comentarios van en español y explican el porqué.
- El estado de la interfaz se controla con clases en `<html>` y `classList`,
  como `scrolled`/`is-on` en `src/scripts/fx-extra.ts:27-28`.
- Las transiciones de vista de los títulos siguen usando `transition:name`. Las
  portadas usan el `view-transition-name` estándar en `style` a propósito:
  `transition:name` añade el fundido de Astro y aquí se necesita controlar las
  dos capturas. Es el escape documentado para este caso.
- `view-transition-class` y `::view-transition-*(*.clase)` son Baseline desde
  octubre de 2025. Si un navegador no los soporta, ignora esas reglas y se
  queda el morph por defecto; el arreglo estructural (nombre en el marco y
  sin entradas a medias) se mantiene.

## Pasos

1. `src/pages/index.astro:72-80` y `:108-117`: quitar `transition:name` de las
   dos imágenes; poner `style={`view-transition-name: program-cover-${...}`}`
   en `.spotlight-media` y `.card-thumb-wrap` respectivamente.
2. `src/pages/programas/index.astro:74-85`: quitar `transition:name` de la
   imagen y poner el `style` en `.card-thumb-wrap`. No toques el script de
   filtros.
3. `src/pages/programas/[id].astro:72-84`: quitar `transition:name` de la
   imagen y poner el `style` en `.cover-wrap`.
4. `src/styles/global.css:444-449` y `:551-556`: añadir los `border-radius` del
   apartado **Target**. No cambies el resto de propiedades.
5. `src/styles/global.css:1338-1351`: añadir el `border-radius` del spotlight
   apilado dentro del `@media (max-width: 820px)` existente.
6. `src/styles/global.css`, después de `.cover-image` (línea 927): añadir el
   bloque `view-transition-class: program-cover`.
7. `src/styles/fx.css:122-127`: dejar `fx-page-in` solo con `opacity: 0` en el
   `from`. No toques `fx-page-out`.
8. `src/styles/fx.css`, después de `fx-page-in`: añadir `@keyframes fx-cover-in`
   y las reglas de `::view-transition-group/old/new(*.program-cover)`, las dos
   reglas `:only-child` y el bloque `html.is-navigating` del apartado
   **Target**, en ese orden.
9. `src/styles/fx.css`, después de `.empty-state:not([hidden])` (línea 88):
   añadir el bloque `html.is-navigated`.
10. `src/scripts/fx-extra.ts`, antes de `astro:page-load` (línea 109): añadir los
    dos listeners de navegación.
11. `src/layouts/BaseLayout.astro:83`: sustituir el comentario por el del
    apartado **Target**.

## Boundaries

- No vuelvas a poner `transition:name` en las imágenes de portada: sin el
  nombre en el wrapper no hay captura recortada.
- No cambies los atributos `src`, `alt`, `width`, `height`, `loading` ni
  `decoding` de las imágenes.
- No toques los títulos (`program-title-*`), la cabecera, `.reveal`, el
  filtrado de `programas/index.astro` ni las funciones existentes de
  `fx-extra.ts`; solo se añaden los dos listeners de navegación.
- No borres las reglas `:only-child`: sin ellas, las portadas que solo existen
  en una de las dos páginas se quedan invisibles hasta el final del morph.
- No cambies el radio de `.spotlight` (22 px) ni el de `.card`
  (`var(--radius)`); los radios nuevos son el recorte interior de esos
  contenedores.
- No toques el bloque `@media (prefers-reduced-motion: reduce)`: sus reglas
  `!important` para `::view-transition-*` ya apagan el morph y siguen ganando a
  estas reglas. Si el plan 003 está aplicado, esas reglas dejan un cruce de
  opacidad; es el comportamiento buscado.
- No cambies duraciones ni curvas de `pageAnim`. Si el plan 003 se aplicó
  antes, `fx-page-in` debe seguir siendo solo opacidad: este plan sustituye el
  desplazamiento de 10 px que describe 003. Si 003 se aplica después, no
  reintroduzcas ese `translateY` (003 no toca ese keyframe).
- No añadas dependencias.
- Si el código encontrado no coincide con los fragmentos citados (drift desde
  `e909a8f`), DETENTE y repórtalo en lugar de improvisar.

## Verificación

- **Mecánica**: `npm install` y `npm run build`. Debe terminar con `Complete!`
  y generar `dist/`.
- **Feel check**: `npm run dev`, DevTools → Animations a 10 %.
  - Recarga directa (`F5`) en Inicio: el hero, el spotlight y las tarjetas
    siguen haciendo su entrada escalonada. Después de navegar, no se repite.
  - Inicio → Programas: las portadas se mueven y escalan sin estirarse; en
    ningún momento se ven esquinas rectas tapando el marco ni el borde de la
    tarjeta por encima de la imagen; al aterrizar no hay salto. Las tarjetas
    que solo existen en Programas no se quedan invisibles hasta el final:
    entran con el fundido general.
  - Programas → ficha: la portada de la tarjeta crece hasta la portada grande
    sin deformarse. El zoom de hover no cambia el encuadre de la captura de
    origen; al final no hay salto de imagen.
  - Ficha → Programas y atrás/adelante del navegador: la portada vuelve a la
    tarjeta sin popping en las esquinas.
  - Con el ratón sobre una tarjeta, navega: la portada no debe “desencajarse”
    al terminar el cruce.
  - En DevTools → Elements, durante la transición:
    `::view-transition-old(*.program-cover)` está a `opacity: 1` y
    `::view-transition-new(*.program-cover)` arranca a `opacity: 0` y entra en
    el último tramo. El grupo mide el marco completo, no la imagen.
  - Durante la navegación, `<html>` lleva `is-navigating` antes de la captura de
    origen; después del swap lleva `is-navigated` y ya no lleva
    `is-navigating`. Una recarga completa no lleva ninguna de las dos.
  - Con `prefers-reduced-motion: reduce` (Rendering panel): la portada no hace
    morph ni se desplaza; solo se funde o cambia de estado.
- **Done when**: ninguna portada compartida muestra el recorte del marco
  durante el vuelo ni da un salto visible al aterrizar en Inicio, Programas o
  una ficha.
