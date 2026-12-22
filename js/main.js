/* ============================================================
   CONFIGURACIÓN CENTRAL
   ============================================================ */
const WEDDING = {
  date: '2027-01-16T15:30:00-04:00',  // hora Bolivia (UTC-4)
  end:  '2027-01-16T23:59:00-04:00',
  tz:   'America/La_Paz',
  venue: 'Salón de eventos La Jarka',
  maps: 'https://maps.app.goo.gl/422GLMXB7XAjkV9h9',
  gallery: 'https://photos.app.goo.gl/UMYVJ3QU7gmjgiTY9',
  rsvpEndpoint: 'https://script.google.com/macros/s/AKfycbyvbSE_x3V8z65uCRHq_1T3WjuCarDSmDegL4JR6njZ8NYtcIVddhqSxr9n_Zf-QfrNpg/exec',
};

/* ============================================================
   ELEMENTOS
   ============================================================ */
const intro     = document.getElementById('intro');
const envelope  = document.getElementById('envelope');
const song      = document.getElementById('song');
const musicBtn  = document.getElementById('music');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

let opened = false;
song.volume = 0.7;

function setPlaying(on) {
  musicBtn.classList.toggle('playing', on);
  musicBtn.setAttribute('aria-pressed', String(on));
}

/* ============================================================
   INTRO: saltar si ya se abrió (sessionStorage)
   ============================================================ */
// Si el navegador bloquea el almacenamiento, el sobre debe abrir igual
function wasOpened() {
  try { return sessionStorage.getItem('wedding-opened') === '1'; } catch (_) { return false; }
}
function rememberOpened() {
  try { sessionStorage.setItem('wedding-opened', '1'); } catch (_) {}
}

const WAS_OPENED = wasOpened();

if (WAS_OPENED && intro) {
  intro.remove();
  document.body.classList.remove('locked');
  document.dispatchEvent(new Event('invitation:opened'));
  opened = true;
}

/* ============================================================
   ABRIR SOBRE
   ============================================================ */
if (envelope && !opened) {
  envelope.addEventListener('click', () => {
    if (opened) return;
    opened = true;

    // Música arranca en el mismo gesto (los móviles lo exigen)
    song.play().then(() => setPlaying(true)).catch(() => setPlaying(false));

    intro.classList.add('opening');
    envelope.classList.add('open');
    if (navigator.vibrate) navigator.vibrate(30);
    setTimeout(() => launchPetals(22), 900);

    setTimeout(() => {
      intro.classList.add('is-hidden');
      document.body.classList.remove('locked');
      rememberOpened();
      document.dispatchEvent(new Event('invitation:opened'));
      setTimeout(() => intro.remove(), 900);
    }, 2200);
  });

  // Destellos dorados de fondo
  for (let i = 0; i < 16; i++) {
    const s = document.createElement('i');
    s.className = 'spark';
    s.style.left = Math.random() * 100 + '%';
    s.style.top  = Math.random() * 100 + '%';
    s.style.setProperty('--s', (3 + Math.random() * 5) + 'px');
    s.style.animationDelay    = (Math.random() * 4) + 's';
    s.style.animationDuration = (3 + Math.random() * 3) + 's';
    intro.appendChild(s);
  }
}

/* ============================================================
   PÉTALOS
   ============================================================ */
function launchPetals(count) {
  for (let i = 0; i < count; i++) {
    const p = document.createElement('span');
    p.className = 'petal';
    p.style.left = Math.random() * 100 + 'vw';
    p.style.setProperty('--dx', (Math.random() * 80 - 40) + 'px');
    p.style.animationDuration = (4 + Math.random() * 3) + 's';
    p.style.animationDelay    = (Math.random() * 1.2) + 's';
    document.body.appendChild(p);
    setTimeout(() => p.remove(), 8500);
  }
}

/* ============================================================
   THEME COLOR
   ============================================================ */
const themeMeta = document.querySelector('meta[name="theme-color"]');
document.addEventListener('invitation:opened', () => {
  if (themeMeta) themeMeta.content = '#f7ecdc';
});

/* ============================================================
   MÚSICA
   ============================================================ */
musicBtn.addEventListener('click', () => {
  if (song.paused) {
    song.play().then(() => setPlaying(true)).catch(() => {});
  } else {
    song.pause();
    setPlaying(false);
  }
});

let wasPlaying = false;
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    wasPlaying = !song.paused;
    song.pause();
  } else if (wasPlaying) {
    song.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
  }
});

/* ============================================================
   REVEAL ON SCROLL
   ============================================================ */
const io = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add('in');
      io.unobserve(entry.target);
    }
  });
}, { threshold: 0.2, rootMargin: '0px 0px -8% 0px' });

document.querySelectorAll('.reveal, .draw').forEach((el) => io.observe(el));

/* ============================================================
   CALENDARIO DE ENERO 2027
   ============================================================ */
const grid = document.getElementById('calendarGrid');

['D', 'L', 'M', 'M', 'J', 'V', 'S'].forEach((d) =>
  grid.insertAdjacentHTML('beforeend', `<span class="dow">${d}</span>`)
);

const YEAR = 2027, MONTH = 0, EVENT_DAY = 16;
const firstWeekday = new Date(YEAR, MONTH, 1).getDay();
const daysInMonth  = new Date(YEAR, MONTH + 1, 0).getDate();

for (let i = 0; i < firstWeekday; i++) grid.insertAdjacentHTML('beforeend', '<span></span>');
for (let d = 1; d <= daysInMonth; d++) {
  grid.insertAdjacentHTML(
    'beforeend',
    d === EVENT_DAY
      ? `<span class="day day--event"><i>${d}</i></span>`
      : `<span class="day">${d}</span>`
  );
}

/* ============================================================
   CUENTA REGRESIVA
   ============================================================ */
const TARGET = new Date(WEDDING.date).getTime();
const cd = {
  d: document.getElementById('cd-d'),
  h: document.getElementById('cd-h'),
  m: document.getElementById('cd-m'),
  s: document.getElementById('cd-s'),
};
const pad = (n) => String(n).padStart(2, '0');

function setValue(el, value) {
  if (el.textContent === value) return;
  el.textContent = value;
  el.classList.remove('pop');
  void el.offsetWidth;
  el.classList.add('pop');
}

const WEDDING_END = new Date(WEDDING.end).getTime();
const cdKicker = document.querySelector('.countdown__kicker');
const cdDone   = document.getElementById('cd-done');

// Antes: cuenta regresiva · Durante: "¡Hoy es el gran día!" · Después: agradecimiento
function tick() {
  const now  = Date.now();
  const diff = TARGET - now;
  if (diff <= 0) {
    const ended = now > WEDDING_END;
    if (cdKicker) cdKicker.hidden = true;
    document.getElementById('countdown').hidden = true;
    cdDone.textContent = ended ? '¡Gracias por acompañarnos!' : '¡Hoy es el gran día!';
    cdDone.hidden = false;
    return !ended;
  }
  const s = Math.floor(diff / 1000);
  setValue(cd.d, pad(Math.floor(s / 86400)));
  setValue(cd.h, pad(Math.floor((s % 86400) / 3600)));
  setValue(cd.m, pad(Math.floor((s % 3600) / 60)));
  setValue(cd.s, pad(s % 60));
  return true;
}

if (tick()) {
  const timer = setInterval(() => { if (!tick()) clearInterval(timer); }, 1000);
}

/* ============================================================
   RSVP — contadores
   ============================================================ */
document.querySelectorAll('.counter').forEach((counter) => {
  const out = counter.querySelector('output');
  const [minus, plus] = counter.querySelectorAll('button');
  const min = +counter.dataset.min;
  const max = +counter.dataset.max;

  const render = (v) => {
    out.textContent = v;
    minus.disabled = v <= min;
    plus.disabled  = v >= max;
  };
  render(+out.textContent);

  counter.addEventListener('click', (e) => {
    const btn = e.target.closest('button');
    if (!btn) return;
    render(Math.min(max, Math.max(min, +out.textContent + +btn.dataset.step)));
    if (navigator.vibrate) navigator.vibrate(10);
  });
});

/* ============================================================
   RSVP — envío
   ============================================================ */
const rsvpForm  = document.getElementById('rsvpForm');
const rsvpError = document.getElementById('rsvpError');
const rsvpBtn   = document.getElementById('rsvpBtn');

const RSVP_STORAGE_KEY = 'wedding-rsvp';
const rsvpDone  = document.getElementById('rsvpDone');
const rsvpReset = document.getElementById('rsvpReset');

function showError(msg) {
  rsvpError.textContent = msg;
  rsvpError.hidden = false;
  rsvpError.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

function showThanks(nombre, adultos, ninos, { celebrate = true } = {}) {
  const partes = [`${adultos} ${adultos === 1 ? 'adulto' : 'adultos'}`];
  if (ninos) partes.push(`${ninos} ${ninos === 1 ? 'niño' : 'niños'}`);
  document.getElementById('rsvpDoneText').textContent =
    `${nombre}, recibimos tu confirmación para ${partes.join(' y ')}. ¡Nos vemos el 16 de enero!`;
  rsvpForm.hidden = true;
  rsvpDone.hidden = false;
  if (celebrate) launchPetals(24);
}

try {
  const savedRsvp = JSON.parse(localStorage.getItem(RSVP_STORAGE_KEY) || 'null');
  if (savedRsvp && savedRsvp.nombre) {
    showThanks(savedRsvp.nombre, savedRsvp.adultos || 1, savedRsvp.ninos || 0, { celebrate: false });
  }
} catch (_) {}

if (rsvpReset) {
  rsvpReset.addEventListener('click', () => {
    try { localStorage.removeItem(RSVP_STORAGE_KEY); } catch (_) {}
    rsvpDone.hidden = true;
    rsvpForm.hidden = false;
    rsvpBtn.disabled = false;
    rsvpBtn.textContent = 'Confirmar asistencia';
  });
}

rsvpForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  rsvpError.hidden = true;

  const fd = new FormData(rsvpForm);

  // Honeypot: si está lleno, es bot → finge éxito
  if ((fd.get('web') || '').trim()) {
    showThanks('amigo', 1, 0);
    return;
  }

  const nombre  = (fd.get('nombre')  || '').trim().replace(/\s+/g, ' ');
  const mensaje = (fd.get('mensaje') || '').trim();
  const adultos = +document.getElementById('adultos').textContent;
  const ninos   = +document.getElementById('ninos').textContent;

  if (nombre.length < 3) {
    showError('Por favor escribe tu nombre completo (mínimo 3 letras).');
    rsvpForm.nombre.focus();
    return;
  }

  rsvpBtn.disabled = true;
  rsvpBtn.textContent = 'Enviando…';

  try {
    const res = await fetch(WEDDING.rsvpEndpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ nombre, adultos, ninos, mensaje }),
    });

    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    const data = await res.json();
    if (!data.ok) {
      showError(data.message || 'No se pudo enviar. Intenta de nuevo.');
      rsvpBtn.disabled = false;
      rsvpBtn.textContent = 'Confirmar asistencia';
      return;
    }

    try {
      localStorage.setItem(RSVP_STORAGE_KEY, JSON.stringify({ nombre, adultos, ninos }));
    } catch (_) {}
    showThanks(nombre, adultos, ninos);
  } catch (err) {
    console.error('[RSVP]', err);
    showError('No se pudo enviar. Revisa tu conexión e inténtalo de nuevo.');
    rsvpBtn.disabled = false;
    rsvpBtn.textContent = 'Confirmar asistencia';
  }
});

/* ============================================================
   AGREGAR AL CALENDARIO
   ============================================================ */
const EVENT = {
  title: 'Boda de Rilmar y Lisbeth',
  start: '20270116T193000Z',  // 15:30 Bolivia = 19:30 UTC
  end:   '20270117T040000Z',  // 00:00 Bolivia del día siguiente
  place: WEDDING.venue,
  maps:  WEDDING.maps,
};
const details = `Ceremonia religiosa a las 15:30 y celebración. Ubicación: ${EVENT.maps}`;

document.getElementById('gcal').href =
  'https://calendar.google.com/calendar/render?action=TEMPLATE' +
  `&text=${encodeURIComponent(EVENT.title)}` +
  `&dates=${EVENT.start}/${EVENT.end}` +
  `&details=${encodeURIComponent(details)}` +
  `&location=${encodeURIComponent(EVENT.place)}`;

const icsEscape = (t) =>
  t.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');

document.getElementById('ics').addEventListener('click', () => {
  const stamp = new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Boda Rilmar y Lisbeth//ES',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    'UID:boda-rilmar-lisbeth-20270116@invitacion',
    `DTSTAMP:${stamp}`,
    `DTSTART:${EVENT.start}`,
    `DTEND:${EVENT.end}`,
    `SUMMARY:${icsEscape(EVENT.title)}`,
    `LOCATION:${icsEscape(EVENT.place)}`,
    `DESCRIPTION:${icsEscape(details)}`,
    'BEGIN:VALARM',
    'TRIGGER:-P1D',
    'ACTION:DISPLAY',
    'DESCRIPTION:Mañana es la boda de Rilmar y Lisbeth',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  const url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = 'boda-rilmar-lisbeth.ics';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
});

/* ============================================================
   COMPARTIR GALERÍA E INVITACIÓN (Web Share API + Toast)
   ============================================================ */
const toastEl = document.getElementById('toast');
let toastTimer;
function showToast(msg) {
  if (!toastEl) return;
  toastEl.textContent = msg;
  toastEl.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toastEl.hidden = true; }, 2600);
}

const shareGallery = document.getElementById('shareGallery');
if (shareGallery && navigator.share) {
  shareGallery.hidden = false;
  shareGallery.addEventListener('click', () => {
    navigator.share({
      title: 'Fotos de la boda de Rilmar y Lisbeth',
      text: 'Sube tus fotos aquí 💛',
      url: WEDDING.gallery,
    }).catch(() => {});
  });
}

const shareInvite = document.getElementById('shareInvite');
if (shareInvite) {
  shareInvite.addEventListener('click', async () => {
    const shareUrl = location.href.split('#')[0];
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Boda de Rilmar y Lisbeth',
          text: '¡Nos casamos! Te invitamos a nuestra boda el 16 de enero de 2027 💍',
          url: shareUrl,
        });
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }
    try {
      await navigator.clipboard.writeText(shareUrl);
      showToast('Enlace de invitación copiado');
    } catch (_) {
      showToast('Copia el enlace desde tu navegador');
    }
  });
}

/* ============================================================
   ICONOS POR SECCIÓN
   ============================================================ */
const ICONS = {
  heart:        '<path d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 2.7 5 6.1 5c2 0 3.4 1.1 4.3 2.4h3.2C14.5 6.1 15.9 5 17.9 5c3.4 0 5.2 3.4 3.7 6.8C19.5 16.4 12 21 12 21z"/>',
  calendar:     '<rect x="3" y="4" width="18" height="17" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
  calendarPlus: '<rect x="3" y="4" width="18" height="17" rx="2"/><path d="M16 2v4M8 2v4M3 10h18M12 13v5M9.5 15.5h5"/>',
  pin:          '<path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>',
  clock:        '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  shirt:        '<path d="M20.38 3.46 16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.47a1 1 0 0 0 .99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.47a2 2 0 0 0-1.34-2.23z"/>',
  camera:       '<path d="M4 8h3l1.5-2h7L17 8h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13" r="3.5"/>',
  mail:         '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
  cross:        '<path d="M12 3v18M7 8h10"/>',
  glass:        '<path d="M8 3h8l-.6 6a3.4 3.4 0 0 1-6.8 0L8 3z"/><path d="M12 12.4V20M8.5 21h7"/>',
  dinner:       '<path d="M6 3v7a2 2 0 0 0 4 0V3M8 3v18"/><path d="M17 21V3c-2 1.5-3 4-3 7v3h3"/>',
  music:        '<path d="M9 18V5l11-2v13"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/>',
  cake:         '<path d="M4 21h16v-7a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v7z"/><path d="M4 17c2 1.5 4 1.5 6 0s4-1.5 6 0 3 1 4 0M12 12V9M12 6.5c-.8-1-.8-2 0-3 .8 1 .8 2 0 3z"/>',
};

const svg = (name) =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name]}</svg>`;

const SECTION_ICONS = {
  '.parents':    'heart',
  '#fecha':      'calendar',
  '#lugar':      'pin',
  '#itinerario': 'clock',
  '#vestimenta': 'shirt',
  '#fotos':      'camera',
  '#confirmar':  'mail',
  '#agendar':    'calendarPlus',
};

Object.entries(SECTION_ICONS).forEach(([selector, name]) => {
  const title = document.querySelector(`${selector} .title`);
  if (!title) return;
  title.insertAdjacentHTML('beforebegin', `<span class="sec-icon reveal">${svg(name)}</span>`);
  io.observe(title.previousElementSibling);
});

const TL_ICONS = ['cross', 'glass', 'heart', 'dinner', 'music', 'cake'];
document.querySelectorAll('.tl__item').forEach((li, i) => {
  li.insertAdjacentHTML('afterbegin', `<span class="tl__icon">${svg(TL_ICONS[i])}</span>`);
});

/* ============================================================
   HERO: animación letra por letra
   ============================================================ */
const heroEl    = document.getElementById('inicio');
const heroNames = heroEl.querySelector('.hero__names');

if (!reduceMotion) {
  let n = 0;
  const letters = (text) => {
    const frag = document.createDocumentFragment();
    for (const c of text) {
      const l = document.createElement('i');
      l.className = 'ch';
      l.style.setProperty('--i', n++);
      l.textContent = c;
      frag.appendChild(l);
    }
    return frag;
  };
  const first  = letters('Rilmar');
  const amp    = document.createElement('span');
  amp.appendChild(letters('&'));
  const second = letters('Lisbeth');

  heroNames.setAttribute('aria-label', 'Rilmar y Lisbeth');
  heroNames.textContent = '';
  heroNames.append(first, ' ', amp, ' ', second);

  // Pétalos suaves
  for (let i = 0; i < 8; i++) {
    const p = document.createElement('i');
    p.className = 'drift';
    p.style.left = Math.random() * 100 + '%';
    p.style.setProperty('--sz', (8 + Math.random() * 10) + 'px');
    p.style.setProperty('--dx', (Math.random() * 120 - 60) + 'px');
    p.style.animationDuration = (9 + Math.random() * 8) + 's';
    p.style.animationDelay    = (-Math.random() * 14) + 's';
    heroEl.appendChild(p);
  }
}

/* ============================================================
   BARRA DE PROGRESO
   ============================================================ */
const bar = document.createElement('div');
bar.className = 'progress';
document.body.appendChild(bar);

let ticking = false;
function onScroll() {
  if (ticking) return;
  ticking = true;
  requestAnimationFrame(() => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.transform = `scaleX(${max > 0 ? Math.min(1, window.scrollY / max) : 0})`;
    ticking = false;
  });
}
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

/* ============================================================
   MENÚ RÁPIDO MÓVIL Y NAVEGACIÓN SUPERIOR
   ============================================================ */
const quickNav     = document.getElementById('quickNav');
const quickNavBtn  = document.getElementById('quickNavBtn');
const quickNavMenu = document.getElementById('quickNavMenu');
const topNav       = document.getElementById('topNav');

const navObs = new IntersectionObserver(([entry]) => {
  const show = !entry.isIntersecting;
  quickNav.classList.toggle('visible', show);
  if (topNav) topNav.classList.toggle('visible', show);
}, { rootMargin: '0px 0px -30% 0px' });
navObs.observe(heroEl);

function closeQuickNav() {
  quickNavMenu.hidden = true;
  quickNavBtn.setAttribute('aria-expanded', 'false');
}

quickNavBtn.addEventListener('click', () => {
  const isOpen = !quickNavMenu.hidden;
  quickNavMenu.hidden = isOpen;
  quickNavBtn.setAttribute('aria-expanded', String(!isOpen));
});

quickNavMenu.addEventListener('click', (e) => {
  if (e.target.tagName === 'A') closeQuickNav();
});

document.addEventListener('click', (e) => {
  if (!quickNavMenu.hidden && !quickNav.contains(e.target)) closeQuickNav();
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !quickNavMenu.hidden) {
    closeQuickNav();
    quickNavBtn.focus();
  }
});

/* ============================================================
   QR DE GALERÍA (carga diferida)
   ============================================================ */
function initQR() {
  const container = document.getElementById('qrFotos');
  if (!container || typeof QRCode === 'undefined') return;

  new QRCode(container, {
    text: WEDDING.gallery,
    width: 220,
    height: 220,
    colorDark: '#2f1f1a',
    colorLight: '#fffaf1',
    correctLevel: QRCode.CorrectLevel.M,
  });
}

const gallerySection = document.getElementById('fotos');
if (gallerySection) {
  const qrObserver = new IntersectionObserver(([entry], obs) => {
    if (!entry.isIntersecting) return;

    if (typeof QRCode !== 'undefined') {
      initQR();
      obs.disconnect();
      return;
    }
    const s = document.createElement('script');
    s.src = 'https://cdn.jsdelivr.net/gh/davidshimjs/qrcodejs@master/qrcode.min.js';
    s.onload = () => { initQR(); obs.disconnect(); };
    document.head.appendChild(s);
  }, { rootMargin: '300px' });
  qrObserver.observe(gallerySection);
}

/* ============================================================
   PWA: Service Worker
   ============================================================ */
if ('serviceWorker' in navigator && location.protocol === 'https:') {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}

