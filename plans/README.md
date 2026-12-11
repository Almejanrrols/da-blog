# Planes de animación

Auditoría de movimiento sobre el commit `2518e18`. Los planes son autocontenidos:
cada uno incluye el código actual, el estado final exacto y la comprobación.

| # | Título | Severidad | Categoría | Estado |
| --- | --- | --- | --- | --- |
| 001 | Filtrar sin reiniciar la entrada de las tarjetas | HIGH | Frecuencia / Interrumpibilidad | TODO |
| 002 | La cabecera se materializa solo al cargar el documento | MEDIUM | Cohesión | TODO |
| 003 | Transición de página con una sola curva y fundido reducido | MEDIUM | Easing / Accesibilidad | TODO |
| 004 | Las portadas compartidas aterrizan sin popping | HIGH | Física / Cohesión | DONE |

> **004 ya está aplicado** en el árbol de trabajo. El `npm run build` y el
> feel-check quedan pendientes: este entorno no tiene Node instalado.

## Orden recomendado

1. **004** — es el popping que se ve en cada navegación con portada.
2. **001** — es el cambio más visible después: el filtrado no reinicia la entrada.
3. **002** — arregla una repetición en cada navegación.
4. **003** — pule el cruce entre páginas y el modo de movimiento reducido.

## Dependencias

001 toca solo `programas/index.astro`. 002, 003 y 004 comparten `fx.css`, y
002/003/004 tocan `BaseLayout.astro` o `fx-extra.ts` en zonas separadas; se
pueden aplicar en cualquier orden con una excepción: **004 debe aplicarse antes
que 003**. 003 copia el comentario de `pageAnim` que habla de un desplazamiento
mínimo y 004 lo sustituye por uno de solo fundido; si 003 va después, vuelve a
dejar el comentario antiguo. 003 no cambia el keyframe `fx-page-in`, así que no
reintroduce el `translateY` que 004 retira.

Detalle importante: **004 sustituye la expectativa de 003** de que la página
nueva entra con un desplazamiento de 10 px. El morph de las portadas necesita
que el marco de destino esté quieto; 004 deja `fx-page-in` con opacidad sola.
Al aplicar 003 después de 004, el keyframe ya no tendrá `translateY(10px)`: no
lo repongas (003 pide no tocarlo, no recrearlo).

## Fuera del alcance

El resto del movimiento ya está bien resuelto y no necesita plan: una sola curva
(`--ease-out`), solo `transform`/`opacity`, microinteracciones limitadas a
`hover: hover`/`pointer: fine`, escalonados de 55-80 ms y cobertura de
`prefers-reduced-motion`. Las oportunidades opcionales (revelado de imágenes con
desenfoque, salida del estado vacío) se valoraron y no se incluyen como plan.
