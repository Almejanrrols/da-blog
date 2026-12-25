# 003 — Transición de página con una sola curva y un fundido en movimiento reducido

- **Status**: DONE (aplicado en el árbol de trabajo; build/feel-check pendientes por falta de Node)
- **Commit**: 2518e18
- **Severity**: MEDIUM
- **Category**: Easing y duración / Accesibilidad
- **Estimated scope**: 2 archivos (`src/layouts/BaseLayout.astro`, `src/styles/fx.css`), ~25 líneas

## Problema

Dos detalles en la transición entre páginas:

1. La salida usa el `ease-out` nativo del navegador (débil) mientras la
   entrada usa la curva fuerte del sistema. Son dos tempos distintos en un
   mismo cruce.
2. Con `prefers-reduced-motion: reduce` todas las transiciones de vista se
   fuerzan a `0.001s`: el cambio de página deja de ser un cruce y pasa a ser
   un corte seco. Reducir movimiento significa menos y más suave, no cero:
   se debe conservar el fundido y quitar el desplazamiento.

`src/layouts/BaseLayout.astro:57-67` — actual:

```js
// Transición de página sobria: fundido breve y un desplazamiento mínimo.
const pageAnim = {
  old: { name: 'fx-page-out', duration: '0.16s', easing: 'ease-out', fillMode: 'both' },
  new: {
    name: 'fx-page-in',
    duration: '0.32s',
    easing: 'cubic-bezier(0.23, 1, 0.32, 1)',
    fillMode: 'both',
  },
};
const pageTransition = { forwards: pageAnim, backwards: pageAnim };
```

`src/styles/fx.css:276-281` — actual:

```css
  ::view-transition-old(*),
  ::view-transition-new(*),
  ::view-transition-group(*) {
    animation-duration: 0.001s !important;
    animation-delay: 0s !important;
  }
```

## Target

Una sola curva — la del token `--ease-out`
(`cubic-bezier(0.23, 1, 0.32, 1)`) — para salida y entrada; salida 180 ms,
entrada 300 ms. `fillMode: 'both'` se mantiene en la salida para que la
página vieja no reaparezca al terminar su animación antes que la nueva.

`src/layouts/BaseLayout.astro` — objetivo:

```js
// Transición de página sobria: solo fundido. El desplazamiento movía el marco
// de destino por separado de la portada compartida. Salida y entrada comparten
// la curva fuerte del sistema en vez del ease-out débil del navegador.
const easeOut = 'cubic-bezier(0.23, 1, 0.32, 1)';
const pageAnim = {
  old: { name: 'fx-page-out', duration: '0.18s', easing: easeOut, fillMode: 'both' },
  new: { name: 'fx-page-in', duration: '0.3s', easing: easeOut, fillMode: 'both' },
};
const pageTransition = { forwards: pageAnim, backwards: pageAnim };
```

En `src/styles/fx.css`, junto a `fx-page-out`/`fx-page-in` (líneas 116-127),
añadir los keyframes silenciosos:

```css
@keyframes fx-page-out-quiet {
  to {
    opacity: 0;
  }
}

@keyframes fx-page-in-quiet {
  from {
    opacity: 0;
  }
}
```

Y sustituir el bloque de movimiento reducido (líneas 276-281) por:

```css
  /* Movimiento reducido: sin desplazamiento ni morph; solo un cruce de
     opacidad, que es la respuesta que ayuda a entender el cambio. */
  ::view-transition-group(*) {
    animation-duration: 0.001s !important;
    animation-delay: 0s !important;
  }

  ::view-transition-old(*) {
    animation-name: fx-page-out-quiet !important;
    animation-duration: 0.16s !important;
    animation-timing-function: linear !important;
    animation-delay: 0s !important;
  }

  ::view-transition-new(*) {
    animation-name: fx-page-in-quiet !important;
    animation-duration: 0.2s !important;
    animation-timing-function: linear !important;
    animation-delay: 0s !important;
  }
```

- `::view-transition-group(*)` a 0.001 s: el grupo (tamaño y posición) salta
  en vez de desplazarse; es lo que pide el movimiento reducido.
- Las pseudo-elementos `old`/`new` conservan `animation-fill-mode` que genera
  Astro; solo se cambian nombre, duración y curva.

## Convenciones del repo

- La curva fuerte ya vive como token en `src/styles/global.css:35` y el
  `pageAnim.new` actual la repite literal porque la API de View Transitions no
  resuelve `var()` en `easing`; se conserva un único literal compartido.
- Los `@keyframes` de transición de página viven en `src/styles/fx.css`,
  sección «Transición entre páginas» (línea 112).
- La preferencia de movimiento reducido se declara una sola vez en
  `src/styles/fx.css:228`; no crear bloques nuevos en `global.css`.

## Pasos

1. `src/layouts/BaseLayout.astro:57-67`: sustituir el bloque por el del
   apartado **Target** (constante `easeOut` + duraciones 0.18 s / 0.3 s).
2. `src/styles/fx.css`, después de `@keyframes fx-page-in` (línea 127):
   añadir `fx-page-out-quiet` y `fx-page-in-quiet`.
3. `src/styles/fx.css:276-281`: sustituir el bloque `0.001s` por el nuevo
   bloque de tres reglas. No dejes ningún selector antiguo.
4. No toques los keyframes `fx-page-out`/`fx-page-in` existentes: son los que
   usa la ruta normal.

## Boundaries

- No cambies el desplazamiento de `fx-page-in` (`translateY(10px)`) ni el
  fundido de `fx-page-out`.
- No toques las entradas internas (`.reveal`, hero, tarjetas) ni el CSS de la
  cabecera.
- No añadas dependencias.
- Si el código encontrado no coincide con los fragmentos citados (drift desde
  el commit `2518e18`), DETENTE y repórtalo en lugar de improvisar.

## Verificación

- **Mecánica**: `npm install` y `npm run build`. Debe terminar con
  `Complete!`.
- **Feel check**: `npm run dev`, con DevTools → Animations a 10 %:
  - navega Inicio → Programas: la página vieja se apaga con la curva rápida
    del sistema (arranque veloz, cola larga) y la nueva sube 10 px en 300 ms;
  - navega Programas → ficha de un programa: la portada sigue haciendo su
    transición compartida y el conjunto termina a la vez, sin sensación de
    dos tempos;
  - activa `prefers-reduced-motion: reduce` (Rendering panel): el cambio de
    página debe seguir viéndose como un cruce de opacidad de ~200 ms, **sin**
    deslizamiento ni morph de la portada (el grupo salta).
- **Done when**: salida y entrada comparten curva, y con movimiento reducido
  hay un cruce de opacidad en lugar de un corte instantáneo.
