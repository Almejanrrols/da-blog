// fx-extra.ts — constelación, cursor, scramble, confeti, blur-up y bump. Se importa una vez desde BaseLayout.
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
const q = <T extends HTMLElement>(s: string) => document.querySelector<T>(s);

/* ---------- Constelación de partículas que reacciona al cursor ---------- */
function constellation() {
  const c = q<HTMLCanvasElement>('.fx-canvas');
  if (!c || reduce) return;
  const ctx = c.getContext('2d')!;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const mouse = { x: -9999, y: -9999 };
  type P = { x: number; y: number; vx: number; vy: number; r: number };
  let w = 0, h = 0, pts: P[] = [], id = 0;

  const resize = () => {
    w = innerWidth; h = innerHeight;
    c.width = w * dpr; c.height = h * dpr;
    c.style.width = w + 'px'; c.style.height = h + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.min(80, Math.floor((w * h) / 20000));
    pts = Array.from({ length: n }, () => ({
      x: Math.random() * w, y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.28, vy: (Math.random() - 0.5) * 0.28,
      r: Math.random() * 1.4 + 0.4,
    }));
  };
  const loop = () => {
    id = 0;
    if (document.hidden) return;
    ctx.clearRect(0, 0, w, h);
    for (const p of pts) {
      const dx = p.x - mouse.x, dy = p.y - mouse.y, d2 = dx * dx + dy * dy;
      if (d2 < 130 * 130 && d2 > 1) { const d = Math.sqrt(d2); p.vx += (dx / d) * 0.012; p.vy += (dy / d) * 0.012; }
      p.vx *= 0.995; p.vy *= 0.995;
      p.x += p.vx; p.y += p.vy;
      if (p.x < -10) p.x = w + 10; else if (p.x > w + 10) p.x = -10;
      if (p.y < -10) p.y = h + 10; else if (p.y > h + 10) p.y = -10;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283);
      ctx.fillStyle = 'rgba(165,205,255,0.55)'; ctx.fill();
    }
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i];
      for (let j = i + 1; j < pts.length; j++) {
        const b = pts[j], dx = a.x - b.x, dy = a.y - b.y, d2 = dx * dx + dy * dy;
        if (d2 < 120 * 120) {
          ctx.strokeStyle = `rgba(140,190,255,${(1 - Math.sqrt(d2) / 120) * 0.16})`;
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        }
      }
      const mx = a.x - mouse.x, my = a.y - mouse.y, md = Math.sqrt(mx * mx + my * my);
      if (md < 170) {
        ctx.strokeStyle = `rgba(41,151,255,${(1 - md / 170) * 0.4})`;
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke();
      }
    }
    id = requestAnimationFrame(loop);
  };
  const start = () => { if (!id) id = requestAnimationFrame(loop); };
  resize();
  addEventListener('resize', resize);
  addEventListener('pointermove', (e) => { mouse.x = e.clientX; mouse.y = e.clientY; }, { passive: true });
  document.addEventListener('visibilitychange', start);
  start();
}

/* ---------- Cursor personalizado (anillo que sigue con inercia) ---------- */
function cursor() {
  if (!fine || reduce) return;
  const ring = q('.fx-cursor'), dot = q('.fx-cursor-dot');
  if (!ring || !dot) return;
  let x = 0, y = 0, rx = 0, ry = 0, running = false;
  const tick = () => {
    rx += (x - rx) * 0.18; ry += (y - ry) * 0.18;
    ring.style.transform = `translate(${rx}px,${ry}px)`;
    if (Math.abs(x - rx) + Math.abs(y - ry) > 0.1) requestAnimationFrame(tick); else running = false;
  };
  addEventListener('pointermove', (e) => {
    x = e.clientX; y = e.clientY;
    dot.style.transform = `translate(${x}px,${y}px)`;
    ring.classList.add('is-on'); dot.classList.add('is-on');
    if (!running) { running = true; requestAnimationFrame(tick); }
  }, { passive: true });
  document.addEventListener('pointerover', (e) => {
    ring.classList.toggle('is-hot', !!(e.target as Element).closest('a,button,input,.card'));
  });
  document.addEventListener('pointerdown', () => ring.classList.add('is-down'));
  document.addEventListener('pointerup', () => ring.classList.remove('is-down'));
  document.documentElement.addEventListener('pointerleave', () => { ring.classList.remove('is-on'); dot.classList.remove('is-on'); });
}

/* ---------- Scramble de texto en logo y menú ---------- */
const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789#%&@$';
function scramble(el: HTMLElement) {
  if (el.dataset.scr === '1') return;
  const orig = (el.dataset.orig ??= (el.textContent ?? '').trim());
  el.dataset.scr = '1';
  el.style.minWidth = el.offsetWidth + 'px';
  const t0 = performance.now(), dur = 500;
  const step = (t: number) => {
    const p = Math.min((t - t0) / dur, 1);
    el.textContent = [...orig].map((ch, i) =>
      ch === ' ' || i < p * orig.length ? ch : GLYPHS[(Math.random() * GLYPHS.length) | 0]).join('');
    if (p < 1) requestAnimationFrame(step);
    else { el.textContent = orig; el.style.minWidth = ''; el.dataset.scr = ''; }
  };
  requestAnimationFrame(step);
}
if (!reduce) {
  document.addEventListener('pointerover', (e) => {
    const t = (e.target as Element).closest<HTMLElement>('.nav-item, .brand');
    if (t && fine) scramble(t);
  });
}

/* ---------- Confeti al descargar / copiar ---------- */
const COLORS = ['#2997ff', '#8b5cf6', '#38bdf8', '#ffffff', '#ff6bd6'];
function burst(x: number, y: number, n = 16) {
  if (reduce) return;
  for (let i = 0; i < n; i++) {
    const s = document.createElement('i');
    s.className = 'fx-bit';
    s.style.left = x + 'px'; s.style.top = y + 'px';
    s.style.background = COLORS[i % COLORS.length];
    const a = Math.random() * Math.PI * 2, d = 45 + Math.random() * 70;
    s.animate(
      [
        { transform: 'translate(-50%,-50%) scale(1) rotate(0)', opacity: 1 },
        { transform: `translate(calc(-50% + ${Math.cos(a) * d}px), calc(-50% + ${Math.sin(a) * d + 28}px)) scale(0) rotate(${Math.random() * 540}deg)`, opacity: 0 },
      ],
      { duration: 650 + Math.random() * 350, easing: 'cubic-bezier(.2,.8,.2,1)' }
    ).onfinish = () => s.remove();
    document.body.append(s);
  }
}
document.addEventListener('click', (e) => {
  const b = (e.target as Element).closest<HTMLElement>('.btn-download, .btn-copy');
  if (!b) return;
  const r = b.getBoundingClientRect();
  const kb = e.detail === 0;
  burst(kb ? r.left + r.width / 2 : e.clientX, kb ? r.top + r.height / 2 : e.clientY);
});

/* ---------- Por página ---------- */
document.addEventListener('astro:page-load', () => {
  // Blur-up de imágenes que aún no cargaron
  document.querySelectorAll<HTMLImageElement>('.card-thumb, .cover-image').forEach((img) => {
    if (img.complete) return;
    img.classList.add('fx-wait');
    const done = () => img.classList.remove('fx-wait');
    img.addEventListener('load', done, { once: true });
    img.addEventListener('error', done, { once: true });
  });
  // Pulso en el contador de resultados al filtrar
  const rc = q('#results-count');
  if (rc) {
    new MutationObserver(() => {
      rc.classList.remove('fx-bump'); void rc.offsetWidth; rc.classList.add('fx-bump');
    }).observe(rc, { childList: true, characterData: true, subtree: true });
  }
});

constellation();
cursor();

/* =====================  EXTRA 2  ===================== */

/* Ripple delegado (botones, pills, copiar, volver arriba) */
document.addEventListener('pointerdown', (e) => {
  if (reduce) return;
  const b = (e.target as Element).closest<HTMLElement>('.btn-download, .pill, .btn-copy, .fx-top');
  if (!b) return;
  const r = b.getBoundingClientRect();
  const size = Math.max(r.width, r.height) * 2;
  const s = document.createElement('span');
  s.className = 'fx-ripple';
  s.style.cssText = `width:${size}px;height:${size}px;left:${e.clientX - r.left - size / 2}px;top:${e.clientY - r.top - size / 2}px`;
  b.append(s);
  s.addEventListener('animationend', () => s.remove());
});

/* Magnético delegado */
let mag: HTMLElement | null = null;
const unmag = () => {
  if (!mag) return;
  mag.style.setProperty('--tx', '0px'); mag.style.setProperty('--ty2', '0px'); mag = null;
};
if (fine && !reduce) {
  document.addEventListener('pointermove', (e) => {
    const b = (e.target as Element).closest<HTMLElement>('.btn-download, .fx-top');
    if (b !== mag) unmag();
    if (!b) return;
    mag = b;
    const r = b.getBoundingClientRect();
    b.style.setProperty('--tx', `${(e.clientX - r.left - r.width / 2) * 0.14}px`);
    b.style.setProperty('--ty2', `${(e.clientY - r.top - r.height / 2) * 0.22}px`);
  });
}

/* Onda expansiva en cada clic */
document.addEventListener('pointerdown', (e) => {
  if (reduce) return;
  const w = document.createElement('i');
  w.className = 'fx-wave';
  w.style.left = e.clientX + 'px'; w.style.top = e.clientY + 'px';
  w.animate(
    [{ transform: 'translate(-50%,-50%) scale(0)', opacity: 0.6 }, { transform: 'translate(-50%,-50%) scale(1)', opacity: 0 }],
    { duration: 650, easing: 'cubic-bezier(.2,.8,.2,1)' }
  ).onfinish = () => w.remove();
  document.body.append(w);
});

/* Estela de chispas tras el cursor */
if (fine && !reduce) {
  let last = 0;
  addEventListener('pointermove', (e) => {
    const n = performance.now();
    if (n - last < 45) return;
    last = n;
    const d = document.createElement('i');
    d.className = 'fx-trail';
    d.style.left = e.clientX + 'px'; d.style.top = e.clientY + 'px';
    d.animate(
      [
        { transform: 'translate(-50%,-50%) scale(1)', opacity: 0.7 },
        { transform: `translate(calc(-50% + ${(Math.random() - 0.5) * 24}px), calc(-50% + ${Math.random() * 22 + 8}px)) scale(0)`, opacity: 0 },
      ],
      { duration: 700, easing: 'ease-out' }
    ).onfinish = () => d.remove();
    document.body.append(d);
  }, { passive: true });
}

/* Barra de carga durante la navegación */
document.addEventListener('astro:before-preparation', () => document.documentElement.classList.add('fx-nav'));
document.addEventListener('astro:page-load', () => document.documentElement.classList.remove('fx-nav'));
