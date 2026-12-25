# Planes de animación

Auditoría de movimiento iniciada sobre el commit `2518e18`; los planes 001-007
están aplicados en el árbol de trabajo. Cada plan es autocontenido: incluye el
código que había, el estado final exacto y la comprobación.

| # | Título | Severidad | Categoría | Estado |
| --- | --- | --- | --- | --- |
| 001 | Filtrar sin reiniciar la entrada de las tarjetas | HIGH | Frecuencia / Interrumpibilidad | DONE |
| 002 | La cabecera se materializa solo al cargar el documento | MEDIUM | Cohesión | DONE |
| 003 | Transición de página con una sola curva y fundido reducido | MEDIUM | Easing / Accesibilidad | DONE |
| 004 | Las portadas compartidas aterrizan sin popping | HIGH | Física / Cohesión | DONE |
| 005 | Feedback de pulsación y hover coherentes | MEDIUM | Feedback / Accesibilidad / Cohesión | DONE |
| 006 | El botón de limpiar búsqueda aparece desde el borde | LOW | Oportunidad / Espacial | DONE |
| 007 | Tarjeta oculta de programa (`/programas/<id>/card`) | FEATURE | Página nueva / Entrada de grupo | DONE |

> **Todo aplicado, build y feel-check pendientes**: este entorno no tiene Node
> instalado, así que `npm run build` y las comprobaciones en navegador quedan
> por ejecutar.

## Orden recomendado

1. **004** — el popping de cada navegación con portada.
2. **001** — el filtrado ya no reinicia la entrada de las tarjetas.
3. **002** — la cabecera persistente deja de repetir su entrada al navegar.
4. **003** — cruce entre páginas con una sola curva y fundido en movimiento
   reducido.
5. **005** — pulsación visible en puntero fino, hover del icono gateado,
   movimiento reducido sin escalas y `.reveal` asentado tras navegar.
6. **006** — aparición y salida suaves del botón × del buscador.
7. **007** — tarjeta oculta de programa con bento y descargas, sin enlaces de
   entrada desde el sitio.

## Dependencias

- 001 toca solo `programas/index.astro`.
- 002, 003, 004 y 005 comparten `fx.css`, `BaseLayout.astro` o `fx-extra.ts`
  en zonas separadas; se aplicaron en orden 004 → 001 → 002 → 003 → 005 → 006.
- **004 antes que 003**: 003 copiaba el comentario de `pageAnim` que hablaba de
  un desplazamiento mínimo; con 004 aplicado se conserva el comentario de solo
  fundido y `fx-page-in` sigue sin `translateY`.
- 006 depende de que 001 y 005 ya estén aplicados en `fx.css`/`global.css`
  (solo añade su reset en la lista de movimiento reducido).

## Fuera del alcance

El resto del movimiento ya está bien resuelto y no necesita plan: una sola curva
(`--ease-out`), solo `transform`/`opacity`, microinteracciones limitadas a
`hover: hover`/`pointer: fine`, escalonados de 55-80 ms y cobertura de
`prefers-reduced-motion`. Oportunidades valoradas y descartadas en la pasada
de `find-animation-opportunities`:

- Salida animada del estado vacío (`empty-state`): el cambio ya queda suavizado
  por el fundido de la rejilla de 001 y el estado es raro; no compensa añadir
  otra transición discreta sobre `hidden`.
- Indicador deslizante en las píldoras de categoría: los botones cambian de
  ancho y se desplazan en móvil; un indicador medido añadiría JS y layout.
- Animación en la paleta de comandos / atajos: no existe esa superficie; los
  enlaces de navegación son de frecuencia alta y ya solo cambian color.
- Desenfoque de revelado en imágenes: carga progresiva ya resuelta con
  `fx-wait` + opacidad; el blur forzaría repintado.
