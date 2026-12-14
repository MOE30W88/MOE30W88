// Universo IronCat: entrada de constelación y sistema solar donde cada planeta es una sección.
(async () => {
  const $ = s => document.querySelector(s);
  const nav = $('.planetas'), ficha = $('.ficha'), canvas = $('#cielo'), datos = $('.datos'), controles = $('.controles');
  let THREE, renderer;
  try {
    THREE = await import('https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js');
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    if (!window.gsap) throw new Error('GSAP no cargó');
  } catch (error) {
    // Sin 3D (sin conexión o sin WebGL): quedan el nombre, el emblema y los enlaces.
    console.warn(error);
    nav.innerHTML = '<a href="../index.html#sobre-mi">Sobre mí</a><a href="../index.html#proyectos">Proyectos</a><a href="../legal/index.html">Legal</a><a href="../index.html#contacto">Contacto</a>';
    return;
  }
  document.body.classList.add('con-3d');

  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const movil = matchMedia('(max-width: 700px)').matches;
  const escalaOrbita = movil ? .65 : 1;
  const duracion = s => quieto ? 0 : s;
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const escena = new THREE.Scene();
  const camara = new THREE.PerspectiveCamera(50, 1, .1, 600);
  escena.add(new THREE.AmbientLight('#aab2e0', 1.1), new THREE.PointLight('#fff0d0', 420, 0, 1.5));
  const astros = crearAstros(THREE);

  const puntos = (posiciones, colores, tam) => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(posiciones, 3));
    if (colores) geo.setAttribute('color', new THREE.BufferAttribute(colores, 3));
    return new THREE.Points(geo, new THREE.PointsMaterial({ size: tam, vertexColors: !!colores, transparent: true }));
  };

  const lejos = new Float32Array((movil ? 900 : 2200) * 3);
  for (let i = 0; i < lejos.length; i += 3) {
    const v = new THREE.Vector3().randomDirection().multiplyScalar(90 + Math.random() * 150);
    lejos.set([v.x, v.y, v.z], i);
  }
  const estrellas = puntos(lejos, null, .45);
  const sol = astros.sol(2.2);
  escena.add(estrellas, sol.grupo);

  const cuerpos = []; // todo lo que se puede visitar
  const orbitas = [];
  function crear(datosCuerpo, padre, textura) {
    const grupo = new THREE.Group();
    const bola = new THREE.Mesh(new THREE.SphereGeometry(datosCuerpo.tam, 40, 40),
      new THREE.MeshStandardMaterial({ map: textura, roughness: .9 }));
    grupo.add(bola, astros.sprite(astros.halo(datosCuerpo.color + '40'), datosCuerpo.tam * 3.4));
    const etiqueta = document.createElement('span');
    etiqueta.innerHTML = `<b style="--color:${datosCuerpo.color}">${datosCuerpo.nombre}</b>`;
    datos.append(etiqueta);
    const cuerpo = { ...datosCuerpo, grupo, bola, etiqueta, padre, angulo: datosCuerpo.fase || 0 };
    bola.userData.cuerpo = cuerpo;
    cuerpos.push(cuerpo);
    return cuerpo;
  }
  const anilloPlano = (interior, exterior, color, opacity) => {
    const m = new THREE.Mesh(new THREE.RingGeometry(interior, exterior, 160),
      new THREE.MeshBasicMaterial({ color, transparent: true, opacity, side: THREE.DoubleSide, depthWrite: false }));
    m.rotation.x = -Math.PI / 2;
    return m;
  };

  SECCIONES.forEach(s => {
    const radio = s.radio * escalaOrbita;
    const planeta = crear({ ...s, radio }, null, astros.textura(s.tipo, s.color));
    const orbita = anilloPlano(radio - .02, radio + .02, s.color, .25);
    orbitas.push(orbita);
    escena.add(orbita, planeta.grupo);
    if (s.anillos) {
      [[1.4, 1.75, .7], [1.85, 2.3, .4]].forEach(([a, b, o]) => {
        const anillo = anilloPlano(s.tam * a, s.tam * b, s.color, o);
        anillo.rotation.x += .42;
        planeta.grupo.add(anillo);
      });
    }
    (s.lunas || []).forEach((l, i) => {
      const luna = crear({ ...l, tam: .32, radio: s.tam + .8 + i * .55, vel: .5 - i * .08, fase: i * 1.7 }, planeta, astros.textura('roca', l.color));
      planeta.grupo.add(anilloPlano(luna.radio - .008, luna.radio + .008, l.color, .2), luna.grupo);
    });
  });

  // Contacto: un cometa con estela en una órbita alargada
  const cometa = crear({ ...CONTACTO, fase: 3.6, vel: .12 }, null, astros.textura('roca', CONTACTO.color));
  cometa.cometa = true;
  const enElipse = (a, v) => v.set((Math.cos(a) * 15 + 4) * escalaOrbita, Math.sin(a) * 1.5, Math.sin(a) * 8 * escalaOrbita);
  const estela = new Float32Array(160 * 3), colorEstela = new Float32Array(160 * 3);
  for (let i = 0; i < 160; i++) colorEstela.set([.3 * (1 - i / 160), .75 * (1 - i / 160), 1 - i / 160], i * 3);
  const cola = puntos(estela, colorEstela, .22);
  cola.material.blending = THREE.AdditiveBlending;
  cola.material.depthWrite = false;
  cola.frustumCulled = false;
  escena.add(cometa.grupo, cola);

  // Entrada: las estrellas forman el gato y luego se hunden en el centro para encender el sol
  const n = EMBLEMA_PUNTOS.length / 5;
  const destino = new Float32Array(n * 3), origen = new Float32Array(n * 3), tono = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const [x, y, r, g, b] = EMBLEMA_PUNTOS.slice(i * 5, i * 5 + 5);
    destino.set([x * .08, y * .08, 0], i * 3);
    const v = new THREE.Vector3().randomDirection().multiplyScalar(20 + Math.random() * 40);
    origen.set([v.x, v.y, v.z], i * 3);
    const c = new THREE.Color().setRGB(r / 255, g / 255, b / 255, THREE.SRGBColorSpace);
    tono.set([c.r, c.g, c.b], i * 3);
  }
  const gato = puntos(origen.slice(), tono, .14);
  escena.add(gato);

  const vista = { giro: 0, alto: movil ? .8 : .42, dist: 40, foco: 0, zoom: 1 };
  const mezcla = { formar: 0, hundir: 0 };
  let elegido = null, base = 40, pausa = false, arrastre = null, recorrido = null;
  const centro = new THREE.Vector3(), mira = new THREE.Vector3(), dir = new THREE.Vector3(), punto = new THREE.Vector3();

  function ajustar() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    renderer.setSize(w, h, false);
    camara.aspect = w / h;
    base = Math.max(32, 24 / camara.aspect);
    if (!elegido) vista.dist = base;
  }
  addEventListener('resize', ajustar);
  ajustar();

  const mundos = [...SECCIONES.map(s => s.id), CONTACTO.id].map(id => cuerpos.find(c => c.id === id));
  const botones = mundos.map(c => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = c.nombre;
    b.style.setProperty('--color', c.color);
    b.setAttribute('aria-pressed', 'false');
    b.addEventListener('click', () => { detener(); visitar(c); });
    nav.append(b);
    return b;
  });

  function visitar(cuerpo) {
    intro.progress(1);
    elegido = cuerpo;
    const seccion = cuerpo && (cuerpo.padre || cuerpo);
    mundos.forEach((m, i) => botones[i].setAttribute('aria-pressed', String(m === seccion)));
    ficha.hidden = !cuerpo;
    if (cuerpo) {
      ficha.querySelector('h2').textContent = cuerpo.nombre;
      ficha.querySelector('.contenido').innerHTML = cuerpo.html; // contenido propio, fijo en secciones.js
      ficha.querySelector('.lunas').replaceChildren(...cuerpos.filter(c => c.padre === seccion).map(luna => {
        const b = document.createElement('button');
        b.type = 'button';
        b.textContent = luna.nombre;
        b.style.setProperty('--color', luna.color);
        b.addEventListener('click', () => { detener(); visitar(luna); });
        return b;
      }));
    }
    const cerca = cuerpo && (cuerpo.lunas ? 13 : cuerpo.padre ? 4 : cuerpo.tam * 9);
    gsap.to(vista, { foco: cuerpo ? 1 : 0, dist: cuerpo ? cerca * (movil ? 1.4 : 1) : base, zoom: 1, duration: duracion(1.4), ease: 'power3.inOut', overwrite: 'auto' });
  }

  function detener() {
    clearInterval(recorrido);
    recorrido = null;
    controles.querySelector('[data-accion=recorrido]').setAttribute('aria-pressed', 'false');
  }
  ficha.querySelector('.cerrar').addEventListener('click', () => { detener(); visitar(null); });
  addEventListener('keydown', e => { if (e.key === 'Escape') { detener(); visitar(null); } });

  controles.hidden = false;
  controles.addEventListener('click', e => {
    const boton = e.target.closest('button');
    if (!boton) return;
    intro.progress(1);
    const accion = boton.dataset.accion;
    if (accion === 'acercar' || accion === 'alejar') {
      const zoom = THREE.MathUtils.clamp(vista.zoom * (accion === 'acercar' ? .8 : 1.25), .4, 1.7);
      gsap.to(vista, { zoom, duration: duracion(.5) });
      return;
    }
    const activo = boton.getAttribute('aria-pressed') !== 'true';
    if (accion === 'recorrido') {
      detener();
      if (activo) {
        let i = 0;
        visitar(mundos[0]);
        recorrido = setInterval(() => {
          if (++i < mundos.length) visitar(mundos[i]);
          else { detener(); visitar(null); }
        }, 5000);
      }
    }
    boton.setAttribute('aria-pressed', String(activo));
    if (accion === 'pausa') pausa = activo;
    if (accion === 'datos') datos.hidden = !activo;
    if (accion === 'vista') gsap.to(vista, { alto: activo ? 1.5 : movil ? .8 : .42, giro: 0, duration: duracion(1.2), ease: 'power3.inOut' });
  });

  const rayo = new THREE.Raycaster();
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
    if (arrastre && arrastre.movido < 8) {
      const r = canvas.getBoundingClientRect();
      rayo.setFromCamera(new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), camara);
      const hit = rayo.intersectObjects([sol.grupo.children[0], ...cuerpos.map(c => c.bola)])[0];
      if (hit) { detener(); visitar(hit.object.userData.cuerpo || null); }
    }
    arrastre = null;
  });
  canvas.addEventListener('pointercancel', () => { arrastre = null; });

  const ocultos = [...mundos.map(c => c.grupo), ...orbitas, cola];
  [sol.grupo, ...ocultos].forEach(o => o.scale.setScalar(.001));
  const intro = gsap.timeline()
    .to(mezcla, { formar: 1, duration: 2.4, ease: 'power3.inOut' })
    .to(mezcla, { hundir: 1, duration: 1.1, ease: 'power3.in' }, '+=.8')
    .to(sol.grupo.scale, { x: 1, y: 1, z: 1, duration: 1, ease: 'back.out(1.6)' }, '-=.25')
    .to(gato.material, { opacity: 0, duration: .4 }, '<')
    .to(ocultos.map(o => o.scale), { x: 1, y: 1, z: 1, duration: .8, stagger: .06 }, '<.3');
  if (quieto) intro.progress(1);

  const reloj = new THREE.Clock();
  let tiempo = 0;
  renderer.setAnimationLoop(() => {
    const dt = Math.min(reloj.getDelta(), .05);
    const paso = quieto || pausa ? 0 : dt;
    tiempo += paso;
    sol.animar(tiempo);
    estrellas.rotation.y += paso * .004;

    gato.visible = gato.material.opacity > 0;
    if (gato.visible) {
      const pos = gato.geometry.attributes.position;
      for (let i = 0; i < pos.array.length; i++) {
        pos.array[i] = (origen[i] + (destino[i] - origen[i]) * mezcla.formar) * (1 - mezcla.hundir);
      }
      pos.needsUpdate = true;
    }

    cuerpos.forEach(c => {
      // el visitado se detiene, igual que el planeta que sostiene a una luna visitada
      if (c !== elegido && c !== elegido?.padre) c.angulo += c.vel * paso;
      if (c.cometa) enElipse(c.angulo, c.grupo.position);
      else c.grupo.position.set(Math.cos(c.angulo) * c.radio, 0, Math.sin(c.angulo) * c.radio);
      c.bola.rotation.y += paso * .25;
    });
    for (let i = 0; i < 160; i++) {
      enElipse(cometa.angulo - i * .006, punto);
      estela.set([punto.x + (i % 7 - 3) * i * .001, punto.y + (i % 5 - 2) * i * .0012, punto.z], i * 3);
    }
    cola.geometry.attributes.position.needsUpdate = true;

    escena.updateMatrixWorld();
    if (elegido) elegido.grupo.getWorldPosition(centro);
    mira.set(0, 0, 0).lerp(centro, vista.foco);
    const alto = vista.alto * Math.min(sol.grupo.scale.x, 1); // de frente mientras se dibuja el gato
    dir.set(Math.sin(vista.giro) * Math.cos(alto), Math.sin(alto), Math.cos(vista.giro) * Math.cos(alto));
    camara.position.copy(mira).addScaledVector(dir, vista.dist * vista.zoom);
    camara.lookAt(mira);
    // deja libre el espacio que ocupa la ficha
    const w = canvas.clientWidth, h = canvas.clientHeight;
    camara.setViewOffset(w, h, movil ? 0 : 170 * vista.foco, movil ? h * .14 * vista.foco : 0, w, h);
    renderer.render(escena, camara);

    if (!datos.hidden) cuerpos.forEach(c => {
      c.grupo.getWorldPosition(punto).project(camara);
      // las lunas solo se nombran al acercarse a su planeta
      const visible = sol.grupo.scale.x > .9 && punto.z < 1 && (!c.padre || elegido === c.padre || elegido?.padre === c.padre);
      c.etiqueta.hidden = !visible;
      c.etiqueta.style.transform = `translate(${(punto.x + 1) / 2 * w}px, ${(1 - punto.y) / 2 * h}px) translate(-50%, 14px)`;
    });
  });
})();
