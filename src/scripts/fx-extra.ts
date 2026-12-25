// fx-extra.ts — estado de la interfaz: pestaña activa, progreso de lectura,
// volver arriba y aparición de bloques. Sin dependencias.
const norm = (p: string) => p.replace(/\/+$/, '') || '/';
const C = 144.5; // circunferencia del anillo (2π·23)
const prefersReduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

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

/* ---------- Pestaña activa del menú ---------- */
function setActiveNav() {
  const path = norm(location.pathname);
  document.querySelectorAll<HTMLElement>('.nav-item').forEach((el) => {
    const href = norm(el.getAttribute('href') || '');
    const active = href === '/' ? path === '/' : path === href || path.startsWith(href + '/');
    el.classList.toggle('active', active);
    if (active) el.setAttribute('aria-current', 'page');
    else el.removeAttribute('aria-current');
  });
}

/* ---------- Progreso de lectura + cabecera + botón ---------- */
function updateScroll() {
  const y = window.scrollY;
  const max = document.documentElement.scrollHeight - window.innerHeight;
  const ring = document.querySelector<SVGCircleElement>('.fx-ring .bar');
  if (ring) {
    ring.style.strokeDashoffset = String(C * (1 - (max > 0 ? Math.min(y / max, 1) : 0)));
  }
  document.querySelector('.fx-top')?.classList.toggle('is-on', y > 560);
  document.querySelector('.site-header')?.classList.toggle('scrolled', y > 8);
}

let raf = 0;
const onScroll = () => {
  if (raf) return;
  raf = requestAnimationFrame(() => {
    raf = 0;
    updateScroll();
  });
};

window.addEventListener('scroll', onScroll, { passive: true });
window.addEventListener('resize', onScroll);

document.addEventListener('click', (event) => {
  const btn = (event.target as Element).closest<HTMLElement>('.fx-top');
  if (!btn) return;
  window.scrollTo({ top: 0, behavior: prefersReduced() ? 'auto' : 'smooth' });
});

/* ---------- Aparición de bloques ---------- */
function setupReveals() {
  const prose = document.querySelector<HTMLElement>('.prose');
  if (prose) {
    [...prose.children].forEach((child, i) => {
      const el = child as HTMLElement;
      if (el.classList.contains('reveal')) return;
      el.classList.add('reveal');
      el.style.setProperty('--d', `${Math.min(i, 8) * 70}ms`);
    });
  }

  // Cabeceras de sección y notas de confianza de la portada: aparecen al
  // entrar en pantalla, con un pequeño escalonado entre elementos hermanos.
  document.querySelectorAll<HTMLElement>('.home-section-head').forEach((el) => {
    el.classList.add('reveal');
  });

  document.querySelectorAll<HTMLElement>('.home-trust-item').forEach((el, i) => {
    el.classList.add('reveal');
    el.style.setProperty('--d', `${Math.min(i, 5) * 80}ms`);
  });

  const reveals = document.querySelectorAll<HTMLElement>('.reveal:not(.is-visible)');
  if (!reveals.length) return;

  // Las páginas que llegan por el router ya hicieron su entrada con el cruce
  // de vistas: sus bloques se muestran asentados, sin repetir el escalonado.
  const settleNow =
    !('IntersectionObserver' in window) ||
    prefersReduced() ||
    document.documentElement.classList.contains('is-navigated');

  if (settleNow) {
    reveals.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        io.unobserve(entry.target);
      });
    },
    { threshold: 0.08 }
  );
  reveals.forEach((el) => io.observe(el));
}

/* ---------- Imágenes: fundido cuando terminan de cargar ---------- */
function setupImages() {
  document
    .querySelectorAll<HTMLImageElement>('.card-thumb, .spotlight-media img, .cover-image')
    .forEach((img) => {
      if (img.complete) {
        img.classList.remove('fx-wait');
        return;
      }
      img.classList.add('fx-wait');
      const done = () => img.classList.remove('fx-wait');
      img.addEventListener('load', done, { once: true });
      img.addEventListener('error', done, { once: true });
    });
}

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

/* ---------- Cada página nueva ---------- */
document.addEventListener('astro:page-load', () => {
  setActiveNav();
  updateScroll();
  setupReveals();
  setupImages();
});

/* Estado inicial (el script se ejecuta una sola vez) */
setActiveNav();
updateScroll();
