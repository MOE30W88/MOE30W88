const toggle = document.querySelector('.theme-toggle');
const root = document.documentElement;
const icon = document.querySelector('.theme-icon');
const savedTheme = localStorage.getItem('ironcat-theme');
if (savedTheme === 'light' || savedTheme === 'dark') root.dataset.theme = savedTheme;
function syncThemeButton() {
  const light = root.dataset.theme === 'light';
  icon.textContent = light ? '☾' : '☼';
  toggle.setAttribute('aria-label', light ? 'Cambiar a tema oscuro' : 'Cambiar a tema claro');
  document.querySelector('meta[name="theme-color"]').content = light ? '#f4f7fb' : '#080b12';
}
syncThemeButton();
toggle.addEventListener('click', () => {
  root.dataset.theme = root.dataset.theme === 'light' ? 'dark' : 'light';
  localStorage.setItem('ironcat-theme', root.dataset.theme);
  syncThemeButton();
});

const menuButton = document.querySelector('.menu-toggle');
const topbar = document.querySelector('.topbar');
const navigation = document.querySelector('#primary-navigation');
function setMenuOpen(isOpen) {
  topbar.classList.toggle('menu-open', isOpen);
  menuButton.setAttribute('aria-expanded', String(isOpen));
  menuButton.setAttribute('aria-label', isOpen ? 'Cerrar menú' : 'Abrir menú');
}
menuButton.addEventListener('click', () => setMenuOpen(menuButton.getAttribute('aria-expanded') !== 'true'));
navigation.addEventListener('click', (event) => {
  if (event.target.closest('a')) setMenuOpen(false);
});
document.addEventListener('click', (event) => {
  if (!topbar.contains(event.target)) setMenuOpen(false);
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') setMenuOpen(false);
});

const projects = {
  sudoku: {
    number: '01',
    title: 'Sudoku',
    type: 'JUEGO MÓVIL',
    description: 'Un juego de lógica para móvil con cuatro niveles y tableros de solución única. Incluye notas, pistas, deshacer, guardado automático, reto diario, tutorial y estadísticas. Los anuncios son videos opcionales por recompensas.',
    technologies: ['Unity 6', 'C#', 'Universal 2D · URP', 'Google Mobile Ads', 'Figma'],
  },
  buscaminas: {
    number: '02',
    title: 'Buscaminas',
    type: 'JUEGO MÓVIL',
    description: 'Una versión móvil del clásico Buscaminas. El jugador puede elegir dificultad, vidas y límite de tiempo; abrir casillas, marcar minas y usar pistas. Incluye guardado automático, estadísticas y videos de recompensa opcionales.',
    technologies: ['Unity 6', 'C#', 'Universal 2D · URP', 'Google Mobile Ads', 'UMP', 'Python · generador'],
  },
  charadas: {
    number: '03',
    title: 'Charadas',
    type: 'JUEGO MÓVIL',
    description: 'Un juego de palabras y mímica que se controla inclinando el teléfono: arriba para acertar y abajo para pasar. Tiene partidas exprés, por equipos y contrarreloj, además de packs en español e inglés.',
    technologies: ['Unity 6', 'C#', 'uGUI', 'Packs JSON', 'Sensor de inclinación'],
  },
  astrolabio: {
    number: '04',
    title: 'Astrolabio',
    type: 'APLICACIÓN MÓVIL',
    description: 'Un reloj astronómico interactivo para explorar el cielo y sus ciclos desde Android. Incluye vistas de astrolabio, día y noche, zodiaco, calendario, rotación, lunario y sistema solar; permite elegir lugar y fecha y configurar avisos locales de eventos.',
    technologies: ['TypeScript', 'Capacitor 8', 'Vite', 'Canvas 2D', 'Geolocation', 'Local Notifications'],
  },
};

const projectDialog = document.querySelector('#project-dialog');
const detailTitle = document.querySelector('#detail-title');
const detailNumber = document.querySelector('#detail-number');
const detailKicker = document.querySelector('#detail-kicker');
const detailDescription = document.querySelector('#detail-description');
const detailTechnologies = document.querySelector('#detail-technologies');
const screenshotTrack = document.querySelector('#screenshot-track');
const screenshotViewport = document.querySelector('#screenshot-viewport');
const galleryDots = document.querySelector('#gallery-dots');
const dialogClose = document.querySelector('.dialog-close');
let lastProjectCard = null;

function galleryScrollBehavior() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth';
}

function makeScreenshotSlot(index) {
  const slot = document.createElement('article');
  slot.className = 'screenshot-slot';
  slot.setAttribute('aria-label', `Espacio para la captura ${index + 1}`);
  slot.innerHTML = `<div class="phone-shell"><div class="phone-screen"><div class="phone-status"><span>9:41</span><span>● ▮</span></div><span class="phone-placeholder-icon">＋</span><b>Tu captura<br />aquí</b><small>ESPACIO ${String(index + 1).padStart(2, '0')}</small><div class="phone-home-indicator"></div></div></div><span class="screen-caption">PANTALLA ${String(index + 1).padStart(2, '0')}</span>`;
  return slot;
}

function openProject(card) {
  const project = projects[card.dataset.project];
  if (!project) return;
  lastProjectCard = card;
  detailTitle.textContent = project.title;
  detailNumber.textContent = project.number;
  detailKicker.textContent = project.type;
  detailDescription.textContent = project.description;
  detailTechnologies.replaceChildren(...project.technologies.map((technology) => {
    const tag = document.createElement('span');
    tag.textContent = technology;
    return tag;
  }));
  screenshotTrack.replaceChildren(...Array.from({ length: 6 }, (_, index) => makeScreenshotSlot(index)));
  galleryDots.replaceChildren(...Array.from({ length: 6 }, (_, index) => {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.className = 'gallery-dot';
    dot.setAttribute('aria-label', `Ir a la pantalla ${index + 1}`);
    dot.addEventListener('click', () => screenshotTrack.children[index].scrollIntoView({ behavior: galleryScrollBehavior(), block: 'nearest', inline: 'center' }));
    return dot;
  }));
  screenshotViewport.scrollLeft = 0;
  projectDialog.showModal();
  updateGalleryDots();
  dialogClose.focus();
}

function updateGalleryDots() {
  const slots = [...screenshotTrack.children];
  if (!slots.length) return;
  const viewportCenter = screenshotViewport.getBoundingClientRect().left + screenshotViewport.clientWidth / 2;
  let nearest = 0;
  let distance = Infinity;
  slots.forEach((slot, index) => {
    const center = slot.getBoundingClientRect().left + slot.offsetWidth / 2;
    const nextDistance = Math.abs(center - viewportCenter);
    if (nextDistance < distance) {
      nearest = index;
      distance = nextDistance;
    }
  });
  [...galleryDots.children].forEach((dot, index) => {
    dot.classList.toggle('is-active', index === nearest);
    dot.setAttribute('aria-current', index === nearest ? 'true' : 'false');
  });
}

document.querySelectorAll('.project-card[data-project]').forEach((card) => {
  card.addEventListener('click', () => openProject(card));
  card.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      openProject(card);
    }
  });
});

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const hero = document.querySelector('.hero-visual');
const parallaxLayers = [...hero.querySelectorAll('[data-parallax]')];
let parallaxFrame = 0;

function updateHeroParallax() {
  parallaxFrame = 0;
  if (reduceMotion.matches) return;
  const bounds = hero.getBoundingClientRect();
  const centerOffset = bounds.top + bounds.height / 2 - window.innerHeight / 2;
  parallaxLayers.forEach((layer) => {
    const depth = Number(layer.dataset.parallax);
      layer.style.setProperty('--parallax-y', `${centerOffset * depth}px`);
  });
}

function scheduleHeroParallax() {
  if (!parallaxFrame) parallaxFrame = requestAnimationFrame(updateHeroParallax);
}

if (!reduceMotion.matches) {
  window.addEventListener('scroll', scheduleHeroParallax, { passive: true });
  window.addEventListener('resize', scheduleHeroParallax, { passive: true });
  hero.addEventListener('pointermove', (event) => {
    if (event.pointerType !== 'mouse') return;
    const bounds = hero.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - 0.5;
    const y = (event.clientY - bounds.top) / bounds.height - 0.5;
    parallaxLayers.forEach((layer) => {
      const depth = Number(layer.dataset.parallax);
      layer.style.setProperty('--parallax-x', `${x * depth * 28}px`);
      layer.style.setProperty('--parallax-pointer-y', `${y * depth * 20}px`);
    });
  });
  hero.addEventListener('pointerleave', () => {
    parallaxLayers.forEach((layer) => {
      layer.style.setProperty('--parallax-x', '0px');
      layer.style.setProperty('--parallax-pointer-y', '0px');
    });
    scheduleHeroParallax();
  });
  scheduleHeroParallax();

  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    document.querySelectorAll('.project-card[data-project]').forEach((card) => {
      card.addEventListener('pointermove', (event) => {
        if (event.pointerType !== 'mouse') return;
        const bounds = card.getBoundingClientRect();
        const x = (event.clientX - bounds.left) / bounds.width - 0.5;
        const y = (event.clientY - bounds.top) / bounds.height - 0.5;
        card.style.transform = `perspective(900px) rotateX(${y * -4}deg) rotateY(${x * 5}deg) translateY(-3px)`;
      });
      card.addEventListener('pointerleave', () => { card.style.transform = ''; });
      card.addEventListener('blur', () => { card.style.transform = ''; });
    });
  }
}

dialogClose.addEventListener('click', () => projectDialog.close());
projectDialog.addEventListener('close', () => lastProjectCard?.focus());
projectDialog.addEventListener('click', (event) => {
  if (event.target === projectDialog) projectDialog.close();
});
screenshotViewport.addEventListener('scroll', updateGalleryDots, { passive: true });
document.querySelectorAll('[data-gallery-move]').forEach((button) => {
  button.addEventListener('click', () => {
    const direction = Number(button.dataset.galleryMove);
    screenshotViewport.scrollBy({ left: direction * screenshotViewport.clientWidth * 0.72, behavior: galleryScrollBehavior() });
  });
});
