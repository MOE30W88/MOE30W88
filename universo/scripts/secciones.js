// Contenido del universo: cada planeta es una sección y las lunas son proyectos.
// Para sumar una app, agrega una luna.
const SECCIONES = [
  { id: 'sobre-mi', nombre: 'Sobre mí', color: '#4aa8ff', tipo: 'tierra', radio: 6, tam: .9, vel: .17, fase: .6,
    html: '<p>Soy Moisés Soriano y creo juegos y aplicaciones móviles bajo el nombre IronCat Studios, desde El Salvador.</p><p>Cuido cada detalle, desde la primera idea hasta el último ajuste.</p>' },
  { id: 'proyectos', nombre: 'Proyectos', color: '#c78a5a', tipo: 'gas', radio: 9.8, tam: 1.45, vel: .1, fase: 2.5,
    html: '<p>Cada luna es un proyecto. Elige uno.</p>',
    lunas: [
      { id: 'sudoku', nombre: 'Sudoku', color: '#7f9cff', html: '<p>Lógica con cuatro niveles, reto diario y estadísticas.</p><small>Unity 6 · C#</small>' },
      { id: 'buscaminas', nombre: 'Buscaminas', color: '#6fd08c', html: '<p>El clásico para móvil, con vidas, pistas y dificultad a tu gusto.</p><small>Unity 6 · C# · Python</small>' },
      { id: 'charadas', nombre: 'Charadas', color: '#e06bd0', html: '<p>Mímica y palabras: inclina el teléfono para acertar o pasar.</p><small>Unity 6 · C#</small>' },
      { id: 'astrolabio', nombre: 'Astrolabio', color: '#e8b75a', html: '<p>Reloj astronómico interactivo para explorar el cielo y sus ciclos.</p><small>TypeScript · Capacitor · Canvas 2D</small>' },
    ] },
  { id: 'tecnologias', nombre: 'Tecnologías', color: '#d9c38f', tipo: 'gas', anillos: true, radio: 13.6, tam: 1.1, vel: .07, fase: 4.3,
    html: '<p>Lo que uso para construir:</p><ul><li>Unity 6 y C#</li><li>TypeScript, JavaScript y Python</li><li>Capacitor, Vite y Canvas 2D</li><li>Three.js y GSAP</li></ul>' },
  { id: 'legal', nombre: 'Legal', color: '#9aa3b5', tipo: 'roca', radio: 17, tam: .75, vel: .05, fase: 1.4,
    html: '<p>Privacidad y términos de todas las apps.</p><p><a href="../legal/index.html">Centro legal ↗</a></p><p><a href="../legal/privacidad.html">Privacidad ↗</a> · <a href="../legal/terminos.html">Términos ↗</a></p>' },
];
const CONTACTO = { id: 'contacto', nombre: 'Contacto', color: '#8fe6ff', tam: .45,
  html: '<p>¿Tienes una idea? Conversemos.</p><p><a href="../index.html#contacto">Ir a contacto ↗</a></p>' };
