# 005 — Feedback de pulsación y hover coherentes

- **Status**: DONE (aplicado en el árbol de trabajo; build/feel-check pendientes por falta de Node)
- **Commit**: fab2710
- **Severity**: MEDIUM
- **Category**: Feedback / Accesibilidad / Cohesión
- **Estimated scope**: 3 archivos (`src/styles/global.css`, `src/styles/fx.css`, `src/scripts/fx-extra.ts`), ~25 líneas

## Problema

1. **La pulsación pierde contra el hover en puntero fino.** `.card:active`
   (`global.css:547`) y `.fx-top:active` (`fx.css:243`) se declaran antes que
   `.card:hover` (`global.css:1309`) y `.fx-top.is-on:hover` (`fx.css:252`),
   que tienen más especificidad o van después. Con ratón, mantener pulsado
   mantiene el estado `:hover`, así que la tarjeta sigue elevada y la burbuja
   sigue en `translateY(-2px)`: no hay feedback de pulsación.
2. **El icono de la burbuja se mueve fuera de `hover: hover`.** `.fx-top:hover
   .fx-top-ico .ico` (`fx.css:286`) aplica `translateY(-1px)` también en
   táctil (hover pegajoso) y el reset de movimiento reducido usa un selector
   con menos especificidad (`.fx-top-ico .ico`), así que no lo neutraliza.
3. **Movimiento reducido deja escalas de pulsación.** El bloque de
   `prefers-reduced-motion` solo anula `.card:active` y `.fx-top:active`; las
   escalas de `.btn-primary`, `.btn-secondary`, `.pill`, `.search-clear` y
   `.btn-download` siguen moviéndose.
4. **Los bloques `.reveal` repiten entrada tras navegar por el router.**
   `setupReveals()` añade `.reveal` y anima `translateY(16px)` en cada
   `astro:page-load`, aunque `html.is-navigated` ya desactiva las entradas CSS
   de la página nueva.

## Target

- La pulsación gana al hover con la misma escala que ya existía:
  ```css
  /* global.css, dentro de @media (hover: hover) and (pointer: fine) */
  .card:hover:active {
    transform: translateY(0) scale(0.995);
  }

  /* fx.css, después del bloque de hover */
  .fx-top.is-on:active {
    transform: scale(0.94);
  }
  ```
- El hover del icono vive dentro de `@media (hover: hover) and (pointer: fine)`
  y su selector exacto aparece en el reset de movimiento reducido.
- El reset de movimiento reducido incluye todas las escalas de pulsación y
  `.search-clear` (incluidos `:not([hidden])` y `[hidden]`).
- `setupReveals()` considera `is-navigated` como asentado:
  ```ts
  const settleNow =
    !('IntersectionObserver' in window) ||
    prefersReduced() ||
    document.documentElement.classList.contains('is-navigated');
  ```
  Si `settleNow`, añade `.is-visible` a todos los `.reveal` y sale. En recarga
  directa (F5) no existe `is-navigated` y el revelado por scroll se mantiene.

## Verificación

- Con ratón en escritorio: pulsar una tarjeta y la burbuja «Volver arriba»
  produce la escala mientras se mantiene pulsado; al soltar vuelve al hover.
- En táctil (o emulando touch): el icono de la burbuja no se desplaza.
- `prefers-reduced-motion: reduce`: ninguna pulsación ni hover mueve o escala;
  los cambios de color/opacidad se conservan.
- Navegar Inicio → Programas → Extra → Inicio con el router: los títulos de
  sección, notas de confianza y prosa aparecen asentados, sin repetir el
  escalonado; al recargar sí se revelan al hacer scroll.
- **Done when**: la pulsación se ve siempre en puntero fino, el movimiento
  reducido no tiene desplazamientos y las páginas del router no reaniman sus
  bloques `.reveal`.
