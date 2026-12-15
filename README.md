<p align="center">
  <img src="public/images/ironcat-emblem.webp" alt="Emblema de IronCat Studios" width="132" />
</p>

<h1 align="center">IronCat Studios</h1>
<p align="center">Moisés Soriano · Desarrollador frontend y creador de juegos y aplicaciones móviles</p>

Este repositorio contiene el sitio de presentación de IronCat Studios y un recorrido por los proyectos en desarrollo. La página está hecha con HTML, CSS y JavaScript, con estilos mobile-first y sin dependencias de instalación.

## Proyectos

### Sudoku

Juego móvil de lógica con cuatro niveles, tableros de solución única, notas, pistas, deshacer, guardado automático, reto diario, tutorial y estadísticas.

**Tecnologías:** Unity 6, C#, Universal Render Pipeline 2D, Google Mobile Ads.

### Buscaminas

Juego móvil con dificultad, vidas y tiempo configurables; modos de revelar y marcar, pistas, pausa, guardado y estadísticas. Los tableros se preparan con un generador externo en Python.

**Tecnologías:** Unity 6, C#, Universal Render Pipeline 2D, Google Mobile Ads, UMP y Python para el generador de niveles.

### Charadas

Juego de palabras y mímica controlado inclinando el teléfono. Incluye partidas exprés, por equipos y contrarreloj, con packs en español e inglés.

**Tecnologías:** Unity 6, C#, uGUI, JSON y sensor de inclinación.

### Ad Astra

Reloj astronómico interactivo para Android con vistas de astrolabio, día y noche, zodiaco, calendario, rotación, lunario y sistema solar. Permite elegir lugar y fecha y configurar avisos locales de eventos.

**Tecnologías:** TypeScript, Capacitor 8, Vite, Canvas 2D, geolocalización y notificaciones locales.

## El sitio

- Diseño responsive con enfoque mobile-first.
- Fichas de proyecto con tecnologías y seis espacios para futuras capturas de pantalla.
- Tema claro y oscuro, con la preferencia guardada en el navegador.
- Centro de privacidad y términos por aplicación. Las páginas legales son plantillas y deben completarse antes de publicarlas en Google Play.

## Portada

La portada (`index.html`) es un sistema solar interactivo (Three.js y GSAP): `styles/universo.css` y `scripts/universo/`. Para sumar una app, agrega una luna en `scripts/universo/secciones.js`.

La página anterior se conserva en `secciones-anteriores.html` y los documentos legales en `legal/`; ambos sin enlace desde la portada por ahora.

## Páginas

- `webs.html`: apps web y de escritorio (mismo formato que `apps.html`).
- `apps.html`: galería de capturas. Para agregar una, guarda el `.webp` en `public/apps/<app>/` y añade su línea en la sección correspondiente.
- `legal/index.html`: políticas de cada app.

## Créditos

Estrellas y constelaciones: [d3-celestial](https://github.com/ofrohn/d3-celestial) (BSD-3), ver `licencias/d3-celestial.txt`.

## Abrir localmente

No requiere dependencias. Abre `index.html` en el navegador o sirve esta carpeta con cualquier servidor estático. Para las imágenes y las rutas de las páginas legales, conserva la estructura de carpetas del repositorio.

## Tecnologías del sitio

El sitio de presentación está construido con HTML, CSS y JavaScript nativos. El stack web de Ad Astra es independiente: TypeScript, Vite y un renderizador Canvas 2D propio.
