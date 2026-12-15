// Datos del sistema solar y contenido de cada sección. Lunas = proyectos: móviles en Saturno, web y escritorio en Júpiter.
// km: diámetro · mkm: distancia media al Sol en millones de km · dias: periodo orbital · vel: km/h
// radio y tam: medidas de la vista compacta
const SOL = { id: 'sol', nombre: 'Sol', km: 1391000, tam: 2.4, valor: '5,500 °C', rotulo: 'Temperatura superficial' };
const PLANETAS = [
  { id: 'mercurio', nombre: 'Mercurio', color: '#a89f96', tipo: 'roca', km: 4879, mkm: 57.9, dias: 88, vel: '170,503', radio: 4.6, tam: .35 },
  { id: 'venus', nombre: 'Venus', color: '#e3c48f', tipo: 'gas', km: 12104, mkm: 108.2, dias: 224.7, vel: '126,074', radio: 6.4, tam: .6,
    seccion: 'Contacto', html: '<p>¿Tienes una idea? Conversemos.</p><p><a href="mailto:moises.soriano.dev@gmail.com">moises.soriano.dev@gmail.com</a></p><p><a href="https://github.com/MOE30W88" target="_blank" rel="noopener">GitHub: MOE30W88 ↗</a></p>' },
  { id: 'tierra', nombre: 'Tierra', color: '#4aa8ff', tipo: 'tierra', km: 12756, mkm: 149.6, dias: 365.25, vel: '107,218', radio: 8.4, tam: .65,
    seccion: 'Sobre mí', html: '<img class="retrato" src="public/images/moises-soriano.webp" width="120" height="120" alt="Retrato de Moisés Soriano"><p>¡Hola! Soy Moisés Soriano, un apasionado de la tecnología, la innovación y el desarrollo. Soy autodidacta y llevo más de 15 años aprendiendo y poniendo en práctica lo que aprendo.</p><p>Mi área principal es el análisis de datos, con Excel y VBA, Python y SQL, pero el desarrollo web y móvil siempre me ha apasionado. Leo y me actualizo constantemente para mantenerme a la vanguardia.</p><p>Hoy me enfoco en juegos móviles y apps de nicho bajo mi sello IronCat Studios, desde El Salvador.</p>' },
  { id: 'marte', nombre: 'Marte', color: '#d0673f', tipo: 'roca', km: 6792, mkm: 227.9, dias: 687, vel: '86,677', radio: 10.4, tam: .45,
    seccion: 'Tecnologías', html: '<p>Lo que uso en este sitio y en mis proyectos.</p><p><strong>Móvil y juegos</strong></p><ul><li>Unity 6, C# y Python</li><li>TypeScript, Vite, Capacitor y Canvas 2D</li></ul><p><strong>Web</strong></p><ul><li>HTML, CSS y JavaScript</li><li>Three.js y GSAP</li><li>Git y GitHub Pages</li></ul><p><strong>Datos</strong></p><ul><li>Excel y VBA</li><li>Python y SQL</li></ul>' },
  { id: 'jupiter', nombre: 'Júpiter', color: '#d9ae80', tipo: 'gas', km: 142984, mkm: 778.6, dias: 4333, vel: '47,002', radio: 15.2, tam: 1.5,
    seccion: 'Web y escritorio', html: '<p>Cada luna es un proyecto web o de escritorio.</p><p><a href="webs.html">Ver todos ↗</a></p>',
    lunas: [
      { id: 'adastra-web', nombre: 'Ad Astra Web', color: '#b8a27e', valor: 'TypeScript', rotulo: 'Aplicación web', html: '<p>El reloj astronómico en el navegador, en español e inglés.</p><small>TypeScript · Vite · Canvas 2D</small><p><a href="webs.html#adastra-web">Ver proyecto ↗</a></p>' },
      { id: 'juego-windows', nombre: 'Nuevo juego', color: '#8d97ab', valor: 'Windows', rotulo: 'Juego de escritorio', html: '<p>Un juego para Windows, en desarrollo.</p><p><a href="webs.html#juego-windows">Ver proyecto ↗</a></p>' },
    ] },
  { id: 'saturno', nombre: 'Saturno', color: '#e3cc94', tipo: 'gas', anillos: true, km: 120536, mkm: 1433.5, dias: 10759, vel: '34,701', radio: 20, tam: 1.25,
    seccion: 'Móvil', html: '<p>Juegos y apps móviles. Cada luna es un proyecto.</p><p><a href="apps.html">Ver todas las apps ↗</a></p>',
    lunas: [
      { id: 'sudoku', nombre: 'Sudoku', color: '#8d97ab', valor: 'Unity 6', rotulo: 'Juego móvil', html: '<p>Lógica con cuatro niveles, reto diario y estadísticas.</p><small>Unity 6 · C#</small><p><a href="apps.html#sudoku">Ver capturas ↗</a></p>' },
      { id: 'buscaminas', nombre: 'Buscaminas', color: '#93a08c', valor: 'Unity 6', rotulo: 'Juego móvil', html: '<p>El clásico para móvil, con vidas, pistas y dificultad a tu gusto.</p><small>Unity 6 · C# · Python</small><p><a href="apps.html#buscaminas">Ver capturas ↗</a></p>' },
      { id: 'charadas', nombre: 'Charadas', color: '#a88f9c', valor: 'Unity 6', rotulo: 'Juego móvil', html: '<p>Mímica y palabras: inclina el teléfono para acertar o pasar.</p><small>Unity 6 · C#</small><p><a href="apps.html#charadas">Ver capturas ↗</a></p>' },
      { id: 'astrolabio', nombre: 'Ad Astra', color: '#b8a27e', valor: 'TypeScript', rotulo: 'Aplicación móvil', html: '<p>Reloj astronómico interactivo para explorar el cielo y sus ciclos.</p><small>TypeScript · Capacitor · Canvas 2D</small><p><a href="apps.html#astrolabio">Ver capturas ↗</a></p>' },
    ] },
  { id: 'urano', nombre: 'Urano', color: '#9fdde0', tipo: 'gas', km: 51118, mkm: 2872.5, dias: 30687, vel: '24,477', radio: 24, tam: .9 },
  { id: 'neptuno', nombre: 'Neptuno', color: '#4f74e8', tipo: 'gas', km: 49528, mkm: 4495.1, dias: 60190, vel: '19,566', radio: 27.5, tam: .88,
    // Legal oculto: para mostrarlo, quita 'Oculta' y agrega 'neptuno' a ORDEN_SECCIONES
    seccionOculta: 'Legal', htmlOculto: '<p>Privacidad y términos de todas las apps.</p><p><a href="legal/index.html">Centro legal ↗</a></p><p><a href="legal/privacidad.html">Privacidad ↗</a> · <a href="legal/terminos.html">Términos ↗</a></p>' },
];
const ORDEN_SECCIONES = ['tierra', 'saturno', 'jupiter', 'marte', 'venus'];
