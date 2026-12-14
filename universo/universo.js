// Universo IronCat: entrada de constelación (C) y sistema solar de proyectos (A).
const PROYECTOS = [
  { nombre: 'Sudoku', color: '#7f9cff', radio: 5, tam: .55, vel: .22, fase: 0.4,
    texto: 'Lógica con cuatro niveles, reto diario y estadísticas.', tec: 'Unity 6 · C#' },
  { nombre: 'Buscaminas', color: '#6fd08c', radio: 7, tam: .6, vel: .16, fase: 2.6,
    texto: 'El clásico para móvil, con vidas, pistas y dificultad a tu gusto.', tec: 'Unity 6 · C# · Python' },
  { nombre: 'Charadas', color: '#e06bd0', radio: 9, tam: .7, vel: .12, fase: 4.5,
    texto: 'Mímica y palabras: inclina el teléfono para acertar o pasar.', tec: 'Unity 6 · C#' },
  { nombre: 'Astrolabio', color: '#e8b75a', radio: 11.3, tam: .75, vel: .09, fase: 1.6,
    texto: 'Reloj astronómico interactivo para explorar el cielo y sus ciclos.', tec: 'TypeScript · Capacitor · Canvas 2D' },
];

(async () => {
  const nav = document.querySelector('.planetas');
  const ficha = document.querySelector('.ficha');
  const canvas = document.querySelector('#cielo');
  let THREE, renderer;
  try {
    THREE = await import('https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js');
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    if (!window.gsap) throw new Error('GSAP no cargó');
  } catch (error) {
    // Sin 3D (sin conexión o sin WebGL): quedan el nombre, el emblema y los enlaces.
    console.warn(error);
    nav.innerHTML = PROYECTOS.map(p => `<a href="../index.html#proyectos">${p.nombre}</a>`).join('');
    return;
  }
  document.body.classList.add('con-3d');

  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const movil = matchMedia('(max-width: 700px)').matches;
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const escena = new THREE.Scene();
  const camara = new THREE.PerspectiveCamera(50, 1, .1, 500);
  escena.add(new THREE.AmbientLight('#aab2e0', 1.8), new THREE.PointLight('#ffe2a8', 220, 0, 1.6));

  const lienzo = (ancho, alto, dibujar) => {
    const c = document.createElement('canvas');
    c.width = ancho; c.height = alto;
    dibujar(c.getContext('2d'), ancho, alto);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  };
  const halo = color => lienzo(128, 128, g => {
    const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    grad.addColorStop(0, color); grad.addColorStop(1, 'transparent');
    g.fillStyle = grad; g.fillRect(0, 0, 128, 128);
  });
  const sprite = (mapa, escala, extra) => {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: mapa, transparent: true, depthWrite: false, ...extra }));
    s.scale.setScalar(escala);
    return s;
  };
  const puntos = (posiciones, colores, tam) => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(posiciones, 3));
    if (colores) geo.setAttribute('color', new THREE.BufferAttribute(colores, 3));
    return new THREE.Points(geo, new THREE.PointsMaterial({ size: tam, vertexColors: !!colores, transparent: true }));
  };

  // Estrellas de fondo
  const lejos = new Float32Array((movil ? 900 : 2200) * 3);
  for (let i = 0; i < lejos.length; i += 3) {
    const v = new THREE.Vector3().randomDirection().multiplyScalar(60 + Math.random() * 120);
    lejos.set([v.x, v.y, v.z], i);
  }
  const estrellas = puntos(lejos, null, .35);
  escena.add(estrellas);

  // Sol: el emblema con su corona
  const sol = new THREE.Group();
  const emblema = await new THREE.TextureLoader().loadAsync(EMBLEMA_URL);
  emblema.colorSpace = THREE.SRGBColorSpace;
  const corona = sprite(halo('#ffc86199'), 8, { blending: THREE.AdditiveBlending });
  sol.add(corona, sprite(emblema, 5));
  escena.add(sol);

  // Superficie propia de cada planeta
  const superficies = {
    Sudoku: (g, w, h) => {
      g.strokeStyle = '#ffffffaa';
      for (let i = 0; i <= 18; i++) { g.lineWidth = i % 3 ? 1 : 3; g.strokeRect(i * w / 18, -5, 0.1, h + 10); }
      for (let i = 0; i <= 9; i++) { g.lineWidth = i % 3 ? 1 : 3; g.strokeRect(-5, i * h / 9, w + 10, 0.1); }
    },
    Buscaminas: (g, w, h) => {
      for (let i = 0; i < 45; i++) {
        g.fillStyle = '#00000044';
        g.beginPath(); g.arc(Math.random() * w, Math.random() * h, 3 + Math.random() * 12, 0, 7); g.fill();
      }
    },
    Charadas: (g, w, h) => {
      for (let i = 0; i < 220; i++) {
        g.fillStyle = `hsl(${Math.random() * 360} 90% 65%)`;
        g.fillRect(Math.random() * w, Math.random() * h, 7, 4);
      }
    },
    Astrolabio: (g, w, h) => {
      for (let y = 0; y < h; y += 14) { g.fillStyle = y % 28 ? '#5a3d1688' : '#fff0c455'; g.fillRect(0, y, w, 6); }
    },
  };

  const plano = -Math.PI / 2;
  const planetas = PROYECTOS.map(p => {
    const orbita = new THREE.Mesh(new THREE.RingGeometry(p.radio - .015, p.radio + .015, 160),
      new THREE.MeshBasicMaterial({ color: p.color, transparent: true, opacity: .28, side: THREE.DoubleSide }));
    orbita.rotation.x = plano;
    const mapa = lienzo(512, 256, (g, w, h) => { g.fillStyle = p.color; g.fillRect(0, 0, w, h); superficies[p.nombre](g, w, h); });
    const bola = new THREE.Mesh(new THREE.SphereGeometry(p.tam * 1.35, 40, 40), new THREE.MeshStandardMaterial({ map: mapa, roughness: .8 }));
    const grupo = new THREE.Group();
    grupo.add(bola, sprite(halo(p.color + '55'), p.tam * 5.2, { blending: THREE.AdditiveBlending }));
    if (p.nombre === 'Astrolabio') {
      const anillo = new THREE.Mesh(new THREE.RingGeometry(p.tam * 1.9, p.tam * 2.7, 64),
        new THREE.MeshBasicMaterial({ color: p.color, transparent: true, opacity: .55, side: THREE.DoubleSide }));
      anillo.rotation.x = plano + .45;
      grupo.add(anillo);
    }
    escena.add(orbita, grupo);
    const boton = document.createElement('button');
    boton.type = 'button';
    boton.textContent = p.nombre;
    boton.style.setProperty('--color', p.color);
    boton.setAttribute('aria-pressed', 'false');
    nav.append(boton);
    const planeta = { ...p, grupo, bola, orbita, boton, angulo: p.fase };
    boton.addEventListener('click', () => visitar(planeta));
    return planeta;
  });

  // Entrada: estrellas dispersas que forman el gato
  const n = EMBLEMA_PUNTOS.length / 5;
  const destino = new Float32Array(n * 3), origen = new Float32Array(n * 3), tono = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const [x, y, r, g, b] = EMBLEMA_PUNTOS.slice(i * 5, i * 5 + 5);
    destino.set([x * .055, y * .055, 0], i * 3);
    const v = new THREE.Vector3().randomDirection().multiplyScalar(14 + Math.random() * 30);
    origen.set([v.x, v.y, v.z], i * 3);
    const c = new THREE.Color().setRGB(r / 255, g / 255, b / 255, THREE.SRGBColorSpace);
    tono.set([c.r, c.g, c.b], i * 3);
  }
  const gato = puntos(origen.slice(), tono, .09);
  escena.add(gato);

  // Cámara: órbita con arrastre, o siguiendo un planeta
  const vista = { giro: 0, alto: movil ? .7 : .38, dist: 30, foco: 0, zoom: 1 };
  let elegido = null, arrastre = null, base = 30;
  const centro = new THREE.Vector3();

  function ajustar() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    renderer.setSize(w, h, false);
    camara.aspect = w / h;
    camara.updateProjectionMatrix();
    base = Math.max(24, 25 / camara.aspect); // aleja en pantallas angostas para que quepan las órbitas
    if (!elegido) vista.dist = base;
  }
  addEventListener('resize', ajustar);
  ajustar();

  function visitar(planeta) {
    elegido = planeta;
    gsap.to(vista, { zoom: 1, duration: .4 });
    intro.progress(1);
    planetas.forEach(p => p.boton.setAttribute('aria-pressed', String(p === planeta)));
    ficha.hidden = !planeta;
    if (planeta) {
      ficha.querySelector('h2').textContent = planeta.nombre;
      ficha.querySelector('p').textContent = planeta.texto;
      ficha.querySelector('small').textContent = planeta.tec;
      centro.copy(planeta.grupo.position);
    }
    gsap.to(vista, { foco: planeta ? 1 : 0, dist: planeta ? (movil ? 11 : 7) : base, duration: quieto ? 0 : 1.4, ease: 'power3.inOut', overwrite: true });
  }
  ficha.querySelector('.cerrar').addEventListener('click', () => visitar(null));
  addEventListener('keydown', e => e.key === 'Escape' && visitar(null));

  const rayo = new THREE.Raycaster();
  const bajo = e => {
    const r = canvas.getBoundingClientRect();
    rayo.setFromCamera(new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), camara);
    const hit = rayo.intersectObjects(planetas.map(p => p.bola))[0];
    return hit && planetas.find(p => p.bola === hit.object);
  };
  canvas.addEventListener('pointerdown', e => {
    arrastre = { x: e.clientX, y: e.clientY, movido: 0 };
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove', e => {
    if (!arrastre) return;
    const dx = e.clientX - arrastre.x, dy = e.clientY - arrastre.y;
    arrastre.movido += Math.abs(dx) + Math.abs(dy);
    arrastre.x = e.clientX; arrastre.y = e.clientY;
    vista.giro -= dx * .005;
    vista.alto = THREE.MathUtils.clamp(vista.alto + dy * .004, .08, 1.5);
  });
  canvas.addEventListener('pointerup', e => {
    const planeta = arrastre && arrastre.movido < 8 && bajo(e);
    if (planeta) visitar(planeta);
    arrastre = null;
  });
  canvas.addEventListener('pointercancel', () => { arrastre = null; });

  // Controles de vista y etiquetas de datos
  const datos = document.querySelector('.datos');
  const etiquetas = planetas.map(p => {
    const e = document.createElement('span');
    e.style.setProperty('--color', p.color);
    e.innerHTML = `<b>${p.nombre}</b>${p.tec}`;
    datos.append(e);
    return e;
  });
  const controles = document.querySelector('.controles');
  controles.hidden = false;
  controles.addEventListener('click', e => {
    const boton = e.target.closest('button');
    if (!boton) return;
    intro.progress(1);
    const accion = boton.dataset.accion;
    if (accion === 'acercar' || accion === 'alejar') {
      const zoom = THREE.MathUtils.clamp(vista.zoom * (accion === 'acercar' ? .8 : 1.25), .5, 1.6);
      gsap.to(vista, { zoom, duration: quieto ? 0 : .5 });
      return;
    }
    const activo = boton.getAttribute('aria-pressed') !== 'true';
    boton.setAttribute('aria-pressed', String(activo));
    if (accion === 'datos') datos.hidden = !activo;
    if (accion === 'vista') gsap.to(vista, { alto: activo ? 1.5 : movil ? .7 : .38, giro: 0, zoom: activo ? 1.5 : 1, duration: quieto ? 0 : 1.2, ease: 'power3.inOut' });
  });
  const punto = new THREE.Vector3();

  const mezcla = { t: 0 };
  const ocultos = [sol, ...planetas.flatMap(p => [p.grupo, p.orbita])];
  ocultos.forEach(o => o.scale.setScalar(.001));
  const intro = gsap.timeline()
    .to(mezcla, { t: 1, duration: 2.4, ease: 'power3.inOut' })
    .to(sol.scale, { x: 1, y: 1, z: 1, duration: .9, ease: 'back.out(1.6)' }, '+=.7')
    .to(gato.material, { opacity: 0, duration: .8 }, '<')
    .to(ocultos.slice(1).map(o => o.scale), { x: 1, y: 1, z: 1, duration: .8, stagger: .08 }, '<.2');
  if (quieto) intro.progress(1);

  const reloj = new THREE.Clock();
  const meta = new THREE.Vector3(), mira = new THREE.Vector3();
  renderer.setAnimationLoop(() => {
    const dt = Math.min(reloj.getDelta(), .05);
    if (gato.material.opacity > 0) {
      const pos = gato.geometry.attributes.position;
      for (let i = 0; i < pos.array.length; i++) pos.array[i] = origen[i] + (destino[i] - origen[i]) * mezcla.t;
      pos.needsUpdate = true;
    }
    gato.visible = gato.material.opacity > 0;
    planetas.forEach(p => {
      if (!quieto && p !== elegido) p.angulo += p.vel * dt;
      p.grupo.position.set(Math.cos(p.angulo) * p.radio, 0, Math.sin(p.angulo) * p.radio);
      if (!quieto) p.bola.rotation.y += dt * .4;
    });
    if (!quieto) {
      estrellas.rotation.y += dt * .006;
      corona.scale.setScalar(8 + Math.sin(reloj.elapsedTime * 1.5) * .4);
    }
    mira.set(0, 0, 0).lerp(centro, vista.foco);
    // en el gato se mira de frente; luego la cámara se inclina para ver las órbitas
    const alto = vista.alto * sol.scale.x;
    meta.set(Math.sin(vista.giro) * Math.cos(alto), Math.sin(alto), Math.cos(vista.giro) * Math.cos(alto));
    camara.position.copy(mira).addScaledVector(meta, vista.dist * vista.zoom);
    camara.lookAt(mira);
    renderer.render(escena, camara);
    if (!datos.hidden) planetas.forEach((p, i) => {
      punto.copy(p.grupo.position).project(camara);
      etiquetas[i].style.transform = `translate(${(punto.x + 1) / 2 * canvas.clientWidth}px, ${(1 - punto.y) / 2 * canvas.clientHeight}px) translate(-50%, 24px)`;
      etiquetas[i].hidden = punto.z > 1;
    });
  });
})();
