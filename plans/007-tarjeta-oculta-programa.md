# 007 — Tarjeta oculta de programa (/programas/<id>/card)

- **Status**: DONE (aplicado en el árbol de trabajo; build/feel-check pendientes por falta de Node)
- **Commit**: 9eaf379
- **Severity**: FEATURE
- **Category**: Página nueva / Entrada de grupo
- **Estimated scope**: 4 archivos (`src/pages/programas/[id]/card.astro`, `src/styles/card.css`, `src/layouts/BaseLayout.astro`), ~220 líneas

## Qué añade

Ruta estática `/programas/<id>/card` para cada programa no borrador. No se
enlaza desde ninguna página ni navegación (solo URL directa) y se marca
`noindex`. `BaseLayout` gana dos props opcionales: `bare` (sin cabecera, pie ni
botón «Volver arriba») y `noindex` (`<meta name="robots" content="noindex">`).

Contenido de la tarjeta:

- eyebrow con la categoría y `<h1>` con el título del programa;
- bento 2×2 (`dl`) con Versión, Publicado (`pubDate` formateada es-ES),
  Desarrollador y Peso (`fileSize`), con «—» si falta el dato;
- enlaces de descarga de `data.downloads` con `target="_blank"` y
  `rel="noopener noreferrer"`, reutilizando `.btn-download` / `.dl-arrow`.

Tamaño medio: tarjeta `width: min(100%, 560px)`, padding
`clamp(1.35rem, 3.4vw, 2rem)`, radio `var(--radius)`, bento con tiles
`var(--surface-subtle)` y `var(--radius-sm)`. Sin portada ni descripción para
mantenerla compacta.

## Movimiento

- **Gate**: carga directa de una URL oculta = raro / primera vez. Propósito:
  evitar un cambio brusco y asentar el bento como grupo. Entrada CSS de una
  sola pasada; nada anima después.
- **Ingredientes**: `@keyframes` CSS (sin JS), solo `transform` y `opacity`,
  curva `var(--ease-out)` (`cubic-bezier(0.23, 1, 0.32, 1)`).
  - `.program-card`: `card-in 0.28s var(--ease-out) backwards`, desde
    `opacity: 0; translateY(12px) scale(0.985)`.
  - `.bento-tile`: `card-tile-in 0.18s var(--ease-out) backwards`, desde
    `translateY(8px)`; retardo `calc(30ms + var(--i) * 30ms)` → último tile
    termina a 300 ms.
- **Movimiento reducido**: `.program-card` usa `card-fade` (solo opacidad, mismo
  tiempo) y `.bento-tile` no anima.
- **Hover/pulsación**: los botones de descarga heredan `.btn-download` ya
  gateado en `@media (hover: hover) and (pointer: fine)`, con `:active` scale
  0.97 y resets de movimiento reducido del plan 005. No hay hover nuevo.

## Verificación

- `npm run build` debe generar `dist/programas/<id>/card/index.html` por cada
  programa; abrir `/programas/adobe-premiere-pro-cc-2018/card` muestra título,
  bento 2×2 y botón de descarga.
- La tarjeta no aparece enlazada en Inicio, Programas, ficha ni footer.
- Ancho 560 px en escritorio, 100% con margen en móvil; el bento mantiene 2
  columnas legibles a 320 px.
- Con `prefers-reduced-motion: reduce` solo se funde la tarjeta, sin
  desplazamiento ni escalado.
