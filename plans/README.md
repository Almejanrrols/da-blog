# Planes de animación

Auditoría de movimiento sobre el commit `2518e18`. Los planes son autocontenidos:
cada uno incluye el código actual, el estado final exacto y la comprobación.

| # | Título | Severidad | Categoría | Estado |
| --- | --- | --- | --- | --- |
| 001 | Filtrar sin reiniciar la entrada de las tarjetas | HIGH | Frecuencia / Interrumpibilidad | TODO |
| 002 | La cabecera se materializa solo al cargar el documento | MEDIUM | Cohesión | TODO |
| 003 | Transición de página con una sola curva y fundido reducido | MEDIUM | Easing / Accesibilidad | TODO |

## Orden recomendado

1. **001** — es el cambio más visible y el que más veces se percibe.
2. **002** — arregla una repetición en cada navegación.
3. **003** — pule el cruce entre páginas y el modo de movimiento reducido.

## Dependencias

Ninguna: los tres planes tocan archivos distintos (001 → `programas/index.astro`,
002 → `fx.css` + `BaseLayout.astro` + `fx-extra.ts`, 003 → `BaseLayout.astro` +
`fx.css`). 002 y 003 comparten `fx.css` y `BaseLayout.astro` en zonas separadas;
se pueden aplicar en cualquier orden.

## Fuera del alcance

El resto del movimiento ya está bien resuelto y no necesita plan: una sola curva
(`--ease-out`), solo `transform`/`opacity`, microinteracciones limitadas a
`hover: hover`/`pointer: fine`, escalonados de 55-80 ms y cobertura de
`prefers-reduced-motion`. Las oportunidades opcionales (revelado de imágenes con
desenfoque, salida del estado vacío) se valoraron y no se incluyen como plan.
