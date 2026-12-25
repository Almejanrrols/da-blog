# 001 — Filtrar sin reiniciar la entrada de las tarjetas

- **Status**: DONE (aplicado en el árbol de trabajo; build/feel-check pendientes por falta de Node)
- **Commit**: 2518e18
- **Severity**: HIGH
- **Category**: Propósito y frecuencia / Interrumpibilidad
- **Estimated scope**: 1 archivo (`src/pages/programas/index.astro`), ~15 líneas

## Problema

Cada clic en una píldora de categoría vuelve a lanzar una entrada completa,
tarjeta por tarjeta, desde `opacity: 0` y con hasta 120 ms de retardo. Es un
control que se usa decenas de veces por sesión: al pulsar dos o tres píldoras
seguidas la rejilla parpadea y las tarjetas desaparecen y reaparecen.

`src/pages/programas/index.astro:152-176` — actual:

```js
    function playResults() {
      running.forEach((animation) => animation.cancel());
      running = [];
      if (typeof grid.animate !== 'function') return;

      const reduce = reduceMotion();
      const visible = cards.filter((card) => card.style.display !== 'none');
      visible.forEach((card, index) => {
        const animation = card.animate(
          reduce
            ? [{ opacity: 0 }, { opacity: 1 }]
            : [
                { opacity: 0, transform: 'translateY(10px)' },
                { opacity: 1, transform: 'translateY(0)' },
              ],
          {
            duration: reduce ? 180 : 240,
            delay: Math.min(index * 25, 120),
            easing: easeOut,
            fill: 'backwards',
          }
        );
        running.push(animation);
      });
    }
```

Por qué importa: una acción frecuente no debe reproducir una animación de
entrada. Además, cada tarjeta parte de `opacity: 0`, así que una interrupción
deja la rejilla vacía durante el retardo.

## Target

Un solo gesto para todo el resultado: la rejilla baja un poco su opacidad y
vuelve, sin que ninguna tarjeta desaparezca ni se desplace. El cambio de
layout queda enmascarado y pulsar rápido nunca parpadea.

`src/pages/programas/index.astro` — objetivo:

```js
    function playResults() {
      running.forEach((animation) => animation.cancel());
      running = [];
      if (typeof grid.animate !== 'function') return;

      // Un único fundido para todo el resultado: ninguna tarjeta se oculta
      // ni reinicia su entrada, así que filtrar rápido no hace parpadear.
      running.push(
        grid.animate([{ opacity: 0.5 }, { opacity: 1 }], {
          duration: reduceMotion() ? 120 : 180,
          easing: easeOut,
        })
      );
    }
```

- Solo `opacity` sobre el contenedor `.program-grid`; no `transform`, no
  retardo por tarjeta, no `fill`.
- Sin movimiento reducido, el fundido se acorta a 120 ms pero no se elimina
  (la opacidad es la respuesta que ayuda a comprender el cambio).

## Convenciones del repo

- La curva se lee del token CSS `--ease-out` (`src/styles/global.css:35`) y
  se reutiliza tal cual, como ya se hace en `src/pages/programas/index.astro:136-138`.
- Los comentarios van en español y explican el motivo, no el mecanismo.
- Sin dependencias nuevas: la Web Animations API ya se usa aquí.

## Pasos

1. En `src/pages/programas/index.astro`, sustituir la función `playResults()`
   completa (líneas 152-176) por la versión del apartado **Target**. El resto
   del bloque de script no cambia: `running`, `settle`, `applyFilters`,
   `pills`, `searchInput`, `clearBtn` y `resetBtn` siguen igual.
2. No toques la entrada inicial de las tarjetas en `src/styles/fx.css:70-77`
   ni el camino de búsqueda (que llama a `applyFilters(false)` a propósito).

## Boundaries

- No modifiques `src/styles/fx.css`, `global.css` ni el marcado Astro.
- No añadas escalonado, desplazamiento ni `fill` a la animación nueva.
- No cambies el comportamiento de búsqueda ni de las píldoras.
- No añadas dependencias.
- Si el código encontrado no coincide con el fragmento citado (drift desde
  el commit `2518e18`), DETENTE y repórtalo en lugar de improvisar.

## Verificación

- **Mecánica**: `npm install` y después `npm run build`. Debe terminar con
  `Complete!` y generar `dist/`.
- **Feel check**: `npm run dev`, abre `/programas`, en DevTools → Animations
  baja la velocidad a 10 % y pulsa píldoras seguidas. Confirma:
  - las tarjetas **nunca** llegan a ser invisibles ni se desplazan;
  - la rejilla hace un único descenso y subida de opacidad de ~180 ms;
  - pulsar tres píldoras en menos de un segundo no produce parpadeo;
  - con `prefers-reduced-motion: reduce` (Rendering panel) el mismo fundido
    dura ~120 ms y no hay movimiento.
- **Done when**: `playResults()` ya no crea una animación por tarjeta y
  filtrar rápido no oculta ninguna tarjeta.
