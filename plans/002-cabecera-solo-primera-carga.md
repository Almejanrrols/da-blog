# 002 — La cabecera se materializa solo al cargar el documento

- **Status**: DONE (aplicado en el árbol de trabajo; build/feel-check pendientes por falta de Node)
- **Commit**: 2518e18
- **Severity**: MEDIUM
- **Category**: Cohesión / Propósito
- **Estimated scope**: 3 archivos (`src/styles/fx.css`, `src/layouts/BaseLayout.astro`, `src/scripts/fx-extra.ts`), ~12 líneas

## Problema

La cabecera tiene una animación de entrada por CSS y además es
`transition:persist`. Al navegar, Astro reinserta el nodo persistido con
`replaceWith` (`astro/dist/transitions/swap-functions.js`,
`swapBodyElement`); reinsertar un nodo reinicia sus animaciones CSS — Astro
lo documenta como limitación conocida de `transition:persist`. Resultado: la
cabecera vuelve a caer y fundirse en **cada** cambio de página, cuando el
cromo persistente de una app debería quedarse quieto.

`src/styles/fx.css:7-10` — actual:

```css
/* La cabecera se materializa al cargar */
.site-header {
  animation: fx-fade-down 0.5s var(--ease-out) backwards;
}
```

`src/layouts/BaseLayout.astro:96` — actual:

```astro
    <header class="site-header" transition:persist>
```

## Target

La animación queda condicionada a una clase de entrada que solo existe en la
primera carga del documento. El script la retira cuando termina el gesto; como
el elemento persistido conserva su estado entre navegaciones, la cabecera ya
no vuelve a animarse.

`src/styles/fx.css` — objetivo:

```css
/* La cabecera se materializa solo en la carga inicial del documento */
.site-header.is-entering {
  animation: fx-fade-down 0.5s var(--ease-out) backwards;
}
```

`src/styles/fx.css:233` (dentro de `@media (prefers-reduced-motion: reduce)`):
cambiar el selector `.site-header,` por `.site-header.is-entering,`. Sin este
cambio, la regla de la clase (más específica) gana a `animation-name: fx-fade`
y el usuario con movimiento reducido seguiría viendo el desplazamiento.

`src/layouts/BaseLayout.astro:96` — objetivo:

```astro
    <header class="site-header is-entering" transition:persist>
```

`src/scripts/fx-extra.ts` — añadir justo después de las constantes iniciales
(después de la línea 5, `const prefersReduced = ...`):

```ts
/* ---------- Entrada de la cabecera (solo carga inicial) ---------- */
// Es transition:persist: Astro la reinserta al navegar y eso reinicia sus
// animaciones CSS. Al quitar la clase tras el primer gesto, navegar deja la
// cabecera quieta.
const header = document.querySelector<HTMLElement>('.site-header');
if (header?.classList.contains('is-entering')) {
  const settleHeader = () => header.classList.remove('is-entering');
  header.addEventListener('animationend', settleHeader, { once: true });
  window.setTimeout(settleHeader, 700);
}
```

El `setTimeout` es el respaldo si la animación no llega a disparar
`animationend` (por ejemplo, pestaña oculta durante la carga).

## Convenciones del repo

- El estado de la interfaz se controla con clases y `classList`, no con estilos
  inline: mismo patrón que `fx-top`/`scrolled` en `src/scripts/fx-extra.ts:27-28`.
- Los comentarios van en español y explican el porqué.
- La curva es el token existente `--ease-out` (`src/styles/global.css:35`).

## Pasos

1. `src/styles/fx.css:8`: cambiar `.site-header {` por
   `.site-header.is-entering {`. El `@keyframes fx-fade-down` no cambia.
2. `src/styles/fx.css:233`: en la lista del bloque de movimiento reducido,
   sustituir `.site-header,` por `.site-header.is-entering,`.
3. `src/layouts/BaseLayout.astro:96`: añadir la clase `is-entering` al header.
4. `src/scripts/fx-extra.ts`: insertar el bloque de código del apartado
   **Target** después de la línea 5. No lo metas dentro de
   `astro:page-load`: debe ejecutarse una sola vez por documento.
5. No toques `src/styles/global.css` (allí `.site-header` solo tiene
   transiciones de color, no animación).

## Boundaries

- No modifiques el `@keyframes fx-fade-down` ni su duración.
- No cambies el marcado más allá de la clase indicada.
- No añadas dependencias ni listeners de `astro:before-swap` (la clase se
  pierde al reemplazarse los atributos de `<html>`).
- Si el código encontrado no coincide con los fragmentos citados (drift desde
  el commit `2518e18`), DETENTE y repórtalo en lugar de improvisar.

## Verificación

- **Mecánica**: `npm install` y `npm run build`. Debe terminar con `Complete!`.
- **Feel check**: `npm run dev` y confirma:
  - al cargar `/` directamente (F5) la cabecera cae una vez en 500 ms;
  - al navegar Inicio → Programas → Extra, la cabecera **no** se mueve ni
    se desvanece (solo cambia su fondo si haces scroll);
  - en DevTools → Elements, tras 700 ms el header ya no tiene `is-entering`;
  - con `prefers-reduced-motion: reduce`, la primera carga solo funde la
    cabecera (sin desplazamiento) y al navegar no hay animación.
- **Done when**: navegar entre páginas no reinicia la entrada de la cabecera y
  una recarga completa sí la muestra una vez.
