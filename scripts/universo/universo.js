// Universo IronCat: entrada de constelación y sistema solar donde cada planeta es una sección.
(async () => {
  const $ = s => document.querySelector(s);
  const nav = $('.planetas'), ficha = $('.ficha'), guia = $('.guia'), canvas = $('#cielo'), dato = $('.dato'), controles = $('.controles');
  let THREE, renderer;
  try {
    THREE = await import('https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js');
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    if (!window.gsap) throw new Error('GSAP no cargó');
  } catch (error) {
    // Sin 3D (sin conexión o sin WebGL): quedan el nombre, el emblema y los enlaces.
    console.warn(error);
    nav.innerHTML = '<a href="secciones-anteriores.html">Ver sitio sin 3D</a>';
    return;
  }
  document.body.classList.add('con-3d');

  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const movil = matchMedia('(max-width: 700px)').matches;
  const duracion = s => quieto ? 0 : s;
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const escena = new THREE.Scene();
  const camara = new THREE.PerspectiveCamera(50, 1, .01, 900);
  escena.add(new THREE.AmbientLight('#aab2e0', .7), new THREE.PointLight('#fff0d0', 2.4, 0, 0));
  const astros = crearAstros(THREE);

  const puntos = (posiciones, colores, tam) => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(posiciones, 3));
    if (colores) geo.setAttribute('color', new THREE.BufferAttribute(colores, 3));
    return new THREE.Points(geo, new THREE.PointsMaterial({ size: tam, vertexColors: !!colores, transparent: true }));
  };

  const lejos = new Float32Array((movil ? 900 : 2200) * 3);
  for (let i = 0; i < lejos.length; i += 3) {
    const v = new THREE.Vector3().randomDirection().multiplyScalar(220 + Math.random() * 300);
    lejos.set([v.x, v.y, v.z], i);
  }
  const estrellas = puntos(lejos, null, 1.1);
  const sol = astros.sol(SOL.tam);
  escena.add(estrellas, sol.grupo);

  const cuerpos = []; // todo lo que se puede señalar o visitar
  function crear(info, padre, material, forma) {
    const grupo = new THREE.Group(), interno = new THREE.Group(); // interno: se escala según el modo
    const bola = new THREE.Mesh(forma || new THREE.SphereGeometry(info.tam, 40, 40),
      new THREE.MeshStandardMaterial({ roughness: .9, ...material }));
    interno.add(bola);
    grupo.add(interno);
    const cuerpo = { ...info, grupo, interno, bola, padre, angulo: info.fase || 0 };
    cuerpos.push(cuerpo);
    return cuerpo;
  }
  const circulo = new THREE.BufferGeometry().setFromPoints(
    Array.from({ length: 256 }, (_, i) => new THREE.Vector3(Math.cos(i / 256 * Math.PI * 2), 0, Math.sin(i / 256 * Math.PI * 2))));
  const linea = (radio, color, opacity) => {
    const l = new THREE.LineLoop(circulo, new THREE.LineBasicMaterial({ color, transparent: true, opacity }));
    l.scale.setScalar(radio);
    return l;
  };

  const sistema = new THREE.Group(), orbitas = new THREE.Group();
  const planetas = PLANETAS.map((p, i) => {
    const planeta = crear({ ...p, fase: i * 2.4, giro: .5 * 88 / p.dias }, null, { map: astros.textura(p.tipo, p.color) });
    planeta.orbita = linea(p.radio, '#ffffff', p.seccion ? .28 : .13);
    orbitas.add(planeta.orbita);
    sistema.add(planeta.grupo);
    if (p.anillos) {
      [[1.3, 1.75, .75], [1.82, 2.2, .4]].forEach(([a, b, o]) => {
        const anillo = new THREE.Mesh(new THREE.RingGeometry(p.tam * a, p.tam * b, 128),
          new THREE.MeshBasicMaterial({ color: p.color, transparent: true, opacity: o, side: THREE.DoubleSide, depthWrite: false }));
        anillo.rotation.x = -Math.PI / 2 + .42;
        planeta.interno.add(anillo);
      });
    }
    (p.lunas || []).forEach((l, k) => {
      const luna = crear({ ...l, tam: .3, radio: p.tam * 2.4 + .5 + k * .45, giro: .5 - k * .08, fase: k * 1.7 }, planeta,
        (mapa => ({ map: mapa, bumpMap: mapa, bumpScale: 3, roughness: 1 }))(astros.crateres(l.color)),
        astros.irregular(new THREE.SphereGeometry(1, 48, 48), .24, .22, k * 7));
      planeta.interno.add(luna.grupo);
    });
    return planeta;
  });
  const astroSol = { ...SOL, grupo: sol.grupo, escala: 1 };

  // Cinturón de asteroides, entre Marte y Júpiter
  const porForma = movil ? 160 : 380;
  const material = new THREE.MeshStandardMaterial({ roughness: 1, flatShading: true });
  const molde = new THREE.Object3D(), tinte = new THREE.Color();
  const cinturon = [0, 1, 2, 3].map(n => {
    const malla = new THREE.InstancedMesh(astros.irregular(new THREE.IcosahedronGeometry(1, 1), 1, 1.3, n * 11), material, porForma);
    malla.frustumCulled = false;
    const rocas = Array.from({ length: porForma }, (_, i) => {
      malla.setColorAt(i, tinte.setHSL(.06 + Math.random() * .04, .08 + Math.random() * .14, .3 + Math.random() * .3));
      const t = .025 + Math.random() ** 4 * .17; // muchas pequeñas, pocas grandes
      return { f: .26 + (Math.random() + Math.random()) * .24, a: Math.random() * Math.PI * 2, y: (Math.random() - .5) * .7,
        tam: [t * (.7 + Math.random() * .8), t * (.5 + Math.random() * .6), t], giro: Math.random() * 6, vel: .2 + Math.random() };
    });
    sistema.add(malla);
    return { malla, rocas };
  });
  escena.add(orbitas, sistema);

  // Escalas. En "tamanos" las órbitas se abren para que el Sol real quepa; en "distancias" todo se encoge.
  const solReal = 1.5 / 142984 * SOL.km / 2;
  const MODOS = {
    compacta: { sol: 1, radio: p => p.radio, escala: () => 1, base: [46, 40] },
    tamanos: { sol: solReal * 2 / SOL.tam, radio: p => p.radio + 8, escala: p => p.km / 142984 * 1.5 * 2 / p.tam / 2, base: [66, 56] },
    distancias: { sol: .1, radio: p => p.mkm / 4495.1 * 40, escala: () => .18, base: [74, 62] },
  };
  let modo = MODOS.compacta;
  function medidas(nombre, segundos) {
    modo = MODOS[nombre];
    gsap.to(astroSol, { escala: modo.sol, duration: segundos });
    planetas.forEach(p => {
      gsap.to(p, { radio: modo.radio(PLANETAS.find(x => x.id === p.id)), duration: segundos, ease: 'power2.inOut' });
      gsap.to(p.interno.scale, { x: modo.escala(p), y: modo.escala(p), z: modo.escala(p), duration: segundos });
    });
  }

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
  let elegido = null, senalado = null, base = 46, pausa = false, arrastre = null, recorrido = null;
  const centro = new THREE.Vector3(), mira = new THREE.Vector3(), dir = new THREE.Vector3(), punto = new THREE.Vector3();

  function ajustar() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    renderer.setSize(w, h, false);
    camara.aspect = w / h;
    base = Math.max(modo.base[0], modo.base[1] * .7 / camara.aspect);
    if (!elegido) vista.dist = base;
  }
  addEventListener('resize', ajustar);
  ajustar();

  const mundos = ORDEN_SECCIONES.map(id => planetas.find(p => p.id === id));
  const botones = mundos.map(c => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = c.seccion;
    b.style.setProperty('--color', c.color);
    b.setAttribute('aria-pressed', 'false');
    b.addEventListener('click', () => { detener(); visitar(c); });
    nav.append(b);
    return b;
  });

  const distancia = c => {
    if (c === astroSol) return SOL.tam * astroSol.escala * 6;
    const escala = (c.padre || c).interno.scale.x;
    return escala * (c.lunas ? 12 : c.padre ? 3.5 : c.tam * 8);
  };

  function visitar(cuerpo) {
    intro.progress(1);
    elegido = cuerpo;
    const seccion = cuerpo && (cuerpo.padre || cuerpo);
    mundos.forEach((m, i) => botones[i].setAttribute('aria-pressed', String(m === seccion)));
    ficha.hidden = !cuerpo?.html;
    if (cuerpo?.html) {
      ficha.querySelector('h2').textContent = cuerpo.seccion || cuerpo.nombre;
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
    gsap.to(vista, { foco: cuerpo ? 1 : 0, dist: cuerpo ? distancia(cuerpo) * (movil ? 1.4 : 1) : base, zoom: 1, duration: duracion(1.4), ease: 'power3.inOut', overwrite: 'auto' });
  }

  function detener() {
    clearInterval(recorrido);
    recorrido = null;
    controles.querySelector('[data-accion=recorrido]').setAttribute('aria-pressed', 'false');
  }
  ficha.querySelector('.cerrar').addEventListener('click', () => { detener(); visitar(null); });
  addEventListener('keydown', e => { if (e.key === 'Escape') { detener(); visitar(null); } });

  controles.hidden = false;
  controles.querySelector('select').addEventListener('change', e => {
    intro.progress(1);
    detener();
    visitar(null);
    medidas(e.target.value, duracion(1.6));
    base = Math.max(modo.base[0], modo.base[1] * .7 / camara.aspect);
    gsap.to(vista, { dist: base, alto: e.target.value === 'distancias' ? 1.1 : movil ? .8 : .42, duration: duracion(1.6), overwrite: 'auto' });
  });
  controles.addEventListener('click', e => {
    const boton = e.target.closest('button');
    if (!boton) return;
    intro.progress(1);
    const accion = boton.dataset.accion;
    if (accion === 'acercar' || accion === 'alejar') {
      const zoom = THREE.MathUtils.clamp(vista.zoom * (accion === 'acercar' ? .8 : 1.25), .12, 1.7);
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
    if (accion === 'vista') gsap.to(vista, { alto: activo ? 1.5 : movil ? .8 : .42, giro: 0, duration: duracion(1.2), ease: 'power3.inOut' });
  });

  const enPantalla = c => {
    c.grupo.getWorldPosition(punto).project(camara);
    const w = canvas.clientWidth, h = canvas.clientHeight;
    const tam = c === astroSol ? SOL.tam * astroSol.escala : c.tam * (c.padre || c).interno.scale.x;
    camara.getWorldPosition(dir);
    const lejos = c.grupo.getWorldPosition(new THREE.Vector3()).distanceTo(dir);
    return { x: (punto.x + 1) / 2 * w, y: (1 - punto.y) / 2 * h, r: tam / lejos * h / (2 * Math.tan(camara.fov * Math.PI / 360)), visible: punto.z < 1 };
  };
  const bajoElPuntero = e => {
    const r = canvas.getBoundingClientRect(), margen = e.pointerType === 'mouse' ? 10 : 22;
    let mejor = null, menor = Infinity;
    [astroSol, ...cuerpos].forEach(c => {
      const p = enPantalla(c), d = Math.hypot(e.clientX - r.left - p.x, e.clientY - r.top - p.y);
      if (p.visible && d < p.r + margen && d - p.r < menor) { mejor = c; menor = d - p.r; }
    });
    return mejor;
  };

  canvas.addEventListener('pointerdown', e => {
    arrastre = { x: e.clientX, y: e.clientY, movido: 0 };
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove', e => {
    if (!arrastre) {
      senalado = bajoElPuntero(e);
      canvas.style.cursor = senalado ? 'pointer' : '';
      return;
    }
    const dx = e.clientX - arrastre.x, dy = e.clientY - arrastre.y;
    arrastre.movido += Math.abs(dx) + Math.abs(dy);
    arrastre.x = e.clientX; arrastre.y = e.clientY;
    vista.giro -= dx * .005;
    vista.alto = THREE.MathUtils.clamp(vista.alto + dy * .004, .08, 1.5);
  });
  canvas.addEventListener('pointerup', e => {
    if (arrastre && arrastre.movido < 8) {
      const cuerpo = bajoElPuntero(e);
      senalado = cuerpo; // en pantallas táctiles el toque muestra el dato
      if (cuerpo) { detener(); visitar(cuerpo === astroSol ? null : cuerpo); }
    }
    arrastre = null;
  });
  canvas.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') senalado = null; });
  canvas.addEventListener('pointercancel', () => { arrastre = null; });

  const ocultos = [sistema, orbitas];
  [sol.grupo, ...ocultos].forEach(o => o.scale.setScalar(.001));
  const intro = gsap.timeline()
    .to(mezcla, { formar: 1, duration: 2.4, ease: 'power3.inOut' })
    .to(mezcla, { hundir: 1, duration: 1.1, ease: 'power3.in' }, '+=1.8')
    .to(sol.grupo.scale, { x: 1, y: 1, z: 1, duration: 1, ease: 'back.out(1.6)' }, '-=.25')
    .to(gato.material, { opacity: 0, duration: .4 }, '<')
    .to(ocultos.map(o => o.scale), { x: 1, y: 1, z: 1, duration: 1 }, '<.3');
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
      // el visitado o señalado se detiene, igual que el planeta que sostiene a una luna visitada
      if (c !== elegido && c !== elegido?.padre && c !== senalado) c.angulo += c.giro * paso;
      c.grupo.position.set(Math.cos(c.angulo) * c.radio, 0, Math.sin(c.angulo) * c.radio);
      c.bola.rotation.y += paso * .25;
    });
    planetas.forEach(p => p.orbita.scale.setScalar(p.radio));
    const marte = planetas[3].radio, jupiter = planetas[4].radio;
    cinturon.forEach(({ malla, rocas }) => {
      rocas.forEach((roca, k) => {
        const r = marte + (jupiter - marte) * roca.f, a = roca.a + tiempo * .02, g = roca.giro + tiempo * roca.vel;
        molde.position.set(Math.cos(a) * r, roca.y, Math.sin(a) * r);
        molde.rotation.set(g, g * .7, roca.giro);
        molde.scale.set(...roca.tam);
        molde.updateMatrix();
        malla.setMatrixAt(k, molde.matrix);
      });
      malla.instanceMatrix.needsUpdate = true;
    });
    if (intro.progress() === 1) sol.grupo.scale.setScalar(astroSol.escala);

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

    // La ventana flota al lado del astro elegido (en celular queda fija abajo, por espacio)
    const flota = !ficha.hidden && elegido && !matchMedia('(max-width: 700px)').matches;
    guia.hidden = !flota;
    if (!flota) ficha.style.transform = '';
    else {
      const p = enPantalla(elegido), an = ficha.offsetWidth, al = ficha.offsetHeight;
      const sep = p.r * (elegido.lunas ? 2.6 : 1.2) + 40;
      const derecha = p.x + sep + an < w - 12;
      const x = THREE.MathUtils.clamp(derecha ? p.x + sep : p.x - sep - an, 12, w - an - 12);
      const y = THREE.MathUtils.clamp(p.y - 70, 12, Math.max(12, h - al - 130));
      ficha.style.transform = `translate(${x}px, ${y}px)`;
      const dx = (derecha ? x : x + an) - p.x, dy = y + 28 - p.y, largo = Math.hypot(dx, dy), borde = Math.min(p.r, largo);
      guia.style.width = `${largo - borde}px`;
      guia.style.transform = `translate(${p.x + dx / largo * borde}px, ${p.y + dy / largo * borde}px) rotate(${Math.atan2(dy, dx)}rad)`;
    }

    // Ficha científica junto al astro señalado
    const astro = senalado && senalado !== elegido ? senalado : null;
    dato.hidden = !astro;
    if (astro) {
      const p = enPantalla(astro);
      dato.querySelector('span').textContent = astro.nombre + (astro.seccion ? ` · ${astro.seccion}` : '');
      dato.querySelector('b').textContent = astro.valor || `${astro.vel} km/h`;
      dato.querySelector('small').textContent = astro.rotulo || 'Velocidad orbital';
      dato.classList.toggle('izq', p.x > (movil ? w / 2 : w - 260));
      dato.style.transform = `translate(${p.x}px, ${p.y}px)`;
    }
  });
})();
