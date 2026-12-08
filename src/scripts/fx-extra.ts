// fx-extra.ts — indicador del menú que se desliza + dirección de las transiciones entre páginas.
const norm = (p: string) => p.replace(/\/+$/, '') || '/';
const items = () => [...document.querySelectorAll<HTMLElement>('.nav-item')];
const activeItem = () => items().find((i) => i.classList.contains('active')) ?? null;

const tabIndex = (path: string) => {
  const p = norm(path);
  let idx = -1;
  items().forEach((el, i) => {
    const h = norm(el.getAttribute('href') || '');
    const isActive = h === '/' ? p === '/' : p === h || p.startsWith(h + '/');
    if (isActive) idx = i;
  });
  return idx;
};

/* ---------- Indicador deslizante del menú ---------- */
let ind: HTMLElement | null = null;
function ensure() {
  const nav = document.querySelector<HTMLElement>('.nav-links');
  if (!nav) return null;
  ind = nav.querySelector<HTMLElement>('.nav-ind');
  if (!ind) {
    ind = document.createElement('i');
    ind.className = 'nav-ind no-anim';
    nav.append(ind);
    nav.addEventListener('pointerover', (e) => {
      const a = (e.target as Element).closest<HTMLElement>('.nav-item');
      if (a) place(a);
    });
    nav.addEventListener('pointerleave', () => place(activeItem()));
  }
  return ind;
}
function place(el: HTMLElement | null) {
  const i = ensure();
  if (!i) return;
  if (!el) { i.classList.remove('ready'); return; }
  i.style.width = el.offsetWidth + 'px';
  i.style.transform = `translateX(${el.offsetLeft}px)`;
  i.classList.add('ready');
}

document.addEventListener('astro:page-load', () => {
  // espera a que el script del layout marque la pestaña activa
  requestAnimationFrame(() => {
    place(activeItem());
    requestAnimationFrame(() => ind?.classList.remove('no-anim'));
  });
});
document.fonts?.ready.then(() => place(activeItem()));
addEventListener('resize', () => place(activeItem()));

/* ---------- Dirección de la transición según a dónde vas ---------- */
document.addEventListener('astro:before-preparation', (e: any) => {
  const to: URL = e.to, from: URL = e.from;
  const s = document.documentElement.style;
  const ti = tabIndex(to.pathname), fi = tabIndex(from.pathname);
  const toEntry = to.pathname.startsWith('/programas/');
  const fromEntry = from.pathname.startsWith('/programas/');
  const set = (ox: string, oy: string, os: string, nx: string, ny: string, ns: string) => {
    s.setProperty('--fx-ox', ox); s.setProperty('--fx-oy', oy); s.setProperty('--fx-os', os);
    s.setProperty('--fx-nx', nx); s.setProperty('--fx-ny', ny); s.setProperty('--fx-ns', ns);
  };

  if (toEntry && !fromEntry) set('0px', '-10px', '0.97', '0px', '34px', '1');          // abrir entrada: lo viejo se aleja, lo nuevo sube
  else if (ti !== fi && ti >= 0 && fi >= 0) {                                           // cambio de pestaña: desliza en la dirección del menú
    const d = ti > fi ? 1 : -1;
    set(`${-d * 80}px`, '0px', '1', `${d * 80}px`, '0px', '1');
  } else if (fromEntry && !toEntry) set('0px', '24px', '1.02', '0px', '0px', '0.97');  // volver: la entrada cae, el catálogo se acerca
  else set('0px', '-8px', '1', '0px', '16px', '1');

  if (ti >= 0) place(items()[ti]); // el indicador ya viaja mientras carga la página
});
