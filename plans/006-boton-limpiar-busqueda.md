# 006 — El botón de limpiar búsqueda aparece desde el borde

- **Status**: DONE (aplicado en el árbol de trabajo; build/feel-check pendientes por falta de Node)
- **Commit**: fab2710
- **Severity**: LOW
- **Category**: Oportunidad / Espacial / Prevención de cambio brusco
- **Estimated scope**: 2 archivos (`src/styles/global.css`, `src/styles/fx.css`), ~18 líneas

## Problema

El botón «Borrar búsqueda» aparece y desaparece de golpe: el script
(`src/pages/programas/index.astro:144-147`) alterna `hidden` y el CSS lo
resuelve con `.search-clear[hidden] { display: none }` (`global.css:803-805`).
Al escribir la primera letra el icono surge de la nada a la derecha del campo;
al vaciarlo desaparece igual de seco.

Frecuencia: decenas de veces por sesión como máximo (microinteracción de
búsqueda). Propósito: **prevenir un cambio brusco** y **consistencia espacial**
(el botón emerge del borde derecho del campo al que pertenece). Al ser
frecuente, el movimiento debe ser casi imperceptible: 140 ms, escala 0.9 → 1
anclada al borde derecho, solo `opacity` y `transform`.

## Target

`src/styles/global.css` — `.search-clear`:

```css
.search-clear {
  /* resto de propiedades sin cambios */
  opacity: 1;
  transform: scale(1);
  transform-origin: right center;
  transition: background-color 0.15s var(--ease-out), color 0.15s var(--ease-out),
    opacity 0.14s var(--ease-out), transform 0.14s var(--ease-out), visibility 0.14s;
}

/* Se queda montado para poder fundirse al aparecer y al salir; visibility lo
   retira del foco y del árbol de accesibilidad mientras está oculto. */
.search-clear[hidden] {
  visibility: hidden;
  opacity: 0;
  transform: scale(0.9);
  pointer-events: none;
}
```

Se elimina `.search-clear[hidden] { display: none }`: el `display: grid` del
botón sigue ganando al estilo de agente de usuario de `[hidden]`, así que el
nodo permanece montado y puede transicionar; `visibility: hidden` lo saca del
foco y del árbol de accesibilidad.

`src/styles/fx.css` — dentro de `@media (prefers-reduced-motion: reduce)`, la
lista de reset de `transform` incluye `.search-clear`,
`.search-clear:not([hidden])`, `.search-clear[hidden]` y `.search-clear:active`
(none). Se conserva el fundido de opacidad/visibilidad de 140 ms.

## Verificación

- `/programas`: escribe una letra en el buscador y el botón × aparece con un
  fundido y una escala mínima desde el borde derecho en ~140 ms; al vaciar el
  campo se va por el mismo borde, sin desaparecer de golpe.
- Pulsar el botón mantiene la escala de pulsación (`scale(0.94)`).
- Con `prefers-reduced-motion: reduce` el botón solo funde y no escala.
- Oculto no recibe foco por Tab ni se anuncia en lector de pantalla.
- **Done when**: el botón × deja de aparecer y desaparecer de golpe.
