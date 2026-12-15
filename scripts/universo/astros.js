// Fábrica de texturas y materiales: sol de plasma, planetas y lunas generados por código.
function crearAstros(THREE) {
  const azar = (x, y, z) => { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); };
  const mezclar = (a, b, t) => a + (b - a) * t;
  const ruido = (x, y, z) => {
    const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z);
    const suave = t => t * t * (3 - 2 * t);
    const u = suave(x - i), v = suave(y - j), w = suave(z - k);
    const cara = dz => mezclar(mezclar(azar(i, j, k + dz), azar(i + 1, j, k + dz), u), mezclar(azar(i, j + 1, k + dz), azar(i + 1, j + 1, k + dz), u), v);
    return mezclar(cara(0), cara(1), w);
  };
  const fractal = (x, y, z) => ruido(x, y, z) * .55 + ruido(x * 2.3, y * 2.3, z * 2.3) * .3 + ruido(x * 5.1, y * 5.1, z * 5.1) * .15;

  const lienzo = (ancho, alto, dibujar) => {
    const c = document.createElement('canvas');
    c.width = ancho; c.height = alto;
    dibujar(c.getContext('2d'), ancho, alto);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  };

  // Se muestrea el ruido sobre la esfera para que la textura no tenga costura
  function textura(tipo, color) {
    const base = new THREE.Color(color).convertLinearToSRGB();
    return lienzo(384, 192, (g, w, h) => {
      const img = g.createImageData(w, h);
      for (let py = 0; py < h; py++) for (let px = 0; px < w; px++) {
        const lat = (py / h - .5) * Math.PI, lon = px / w * Math.PI * 2;
        const x = Math.cos(lat) * Math.cos(lon), y = Math.sin(lat), z = Math.cos(lat) * Math.sin(lon);
        let r = base.r, gr = base.g, b = base.b, luz = 1;
        if (tipo === 'gas') {
          luz = .65 + .6 * fractal(y * 7 + fractal(x * 2, y * 2, z * 2) * 1.6, 3, 1);
        } else if (tipo === 'roca') {
          luz = .45 + fractal(x * 5, y * 5, z * 5);
        } else {
          const tierra = fractal(x * 2.2 + 9, y * 2.2, z * 2.2);
          if (tierra > .53) { r = .24; gr = .55; b = .27; luz = .7 + tierra * .5; } else { r *= .5; gr *= .7; }
          const nube = Math.max(0, fractal(x * 3.5, y * 7, z * 3.5) - .55) * 2.6;
          r = mezclar(r, 1, nube); gr = mezclar(gr, 1, nube); b = mezclar(b, 1, nube);
        }
        img.data.set([r * luz * 255, gr * luz * 255, b * luz * 255, 255], (py * w + px) * 4);
      }
      g.putImageData(img, 0, 0);
    });
  }

  const halo = color => lienzo(128, 128, g => {
    const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    grad.addColorStop(0, color); grad.addColorStop(1, 'transparent');
    g.fillStyle = grad; g.fillRect(0, 0, 128, 128);
  });
  const sprite = (mapa, escala) => {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: mapa, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    s.scale.setScalar(escala);
    return s;
  };

  // Sol: plasma animado con un shader propio y corona que late
  function sol(radio) {
    const material = new THREE.ShaderMaterial({
      uniforms: { t: { value: 0 } },
      vertexShader: `
        varying vec3 p; varying vec3 n; varying vec3 ver;
        void main() {
          p = position;
          vec4 mv = modelViewMatrix * vec4(position, 1.);
          n = normalize(normalMatrix * normal); ver = -mv.xyz;
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: `
        uniform float t; varying vec3 p; varying vec3 n; varying vec3 ver;
        float h(vec3 q) { return fract(sin(dot(q, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
        float ruido(vec3 q) {
          vec3 i = floor(q), f = fract(q); f = f * f * (3. - 2. * f);
          return mix(mix(mix(h(i), h(i + vec3(1,0,0)), f.x), mix(h(i + vec3(0,1,0)), h(i + vec3(1,1,0)), f.x), f.y),
                     mix(mix(h(i + vec3(0,0,1)), h(i + vec3(1,0,1)), f.x), mix(h(i + vec3(0,1,1)), h(i + vec3(1,1,1)), f.x), f.y), f.z);
        }
        float fbm(vec3 q) { float s = 0., a = .5; for (int i = 0; i < 5; i++) { s += a * ruido(q); q *= 2.1; a *= .5; } return s; }
        void main() {
          vec3 q = p * 1.4;
          float giro = fbm(q + t * .15);
          float v = fbm(q * 2. + giro * 2.5 - t * .12);
          vec3 c = mix(vec3(.75, .12, .0), vec3(1., .55, .02), smoothstep(.25, .55, v));
          c = mix(c, vec3(1., .95, .6), smoothstep(.55, .8, v));
          float borde = pow(1. - max(dot(normalize(n), normalize(ver)), 0.), 2.);
          gl_FragColor = vec4(c + vec3(1., .5, .1) * borde, 1.);
        }`,
    });
    const grupo = new THREE.Group();
    const corona = sprite(halo('#ff9a2ecc'), radio * 4.6);
    grupo.add(new THREE.Mesh(new THREE.SphereGeometry(radio, 64, 64), material), corona, sprite(halo('#ff5a1e44'), radio * 8));
    return { grupo, animar: t => { material.uniforms.t.value = t; corona.scale.setScalar(radio * (4.6 + Math.sin(t * 1.7) * .25)); } };
  }

  // Deforma una malla con ruido según la posición: los vértices compartidos no se separan
  function irregular(geo, radio, fuerza, semilla) {
    const pos = geo.attributes.position, v = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i);
      const d = v.clone().normalize().multiplyScalar(1.7);
      v.multiplyScalar(1 + (fractal(d.x + semilla, d.y, d.z) - .5) * fuerza);
      pos.setXYZ(i, v.x, v.y, v.z);
    }
    geo.scale(radio, radio, radio);
    geo.computeVertexNormals();
    return geo;
  }

  // Superficie lunar: regolito con manchas y cráteres de borde claro
  function crateres(color) {
    return lienzo(512, 256, (g, w, h) => {
      g.fillStyle = color; g.fillRect(0, 0, w, h);
      const punto = (x, y, r, estilo) => { g.fillStyle = estilo; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); };
      for (let i = 0; i < 3500; i++) punto(Math.random() * w, Math.random() * h, Math.random() * 2.2, i % 2 ? '#00000030' : '#ffffff1c');
      for (let i = 0; i < 90; i++) {
        const x = Math.random() * w, y = Math.random() * h, r = 2 + Math.random() ** 3 * 26;
        punto(x, y, r, '#ffffff38'); // borde
        punto(x + r * .12, y + r * .12, r * .82, '#00000048'); // hondonada
        punto(x + r * .3, y + r * .3, r * .45, color + '80'); // fondo
      }
    });
  }

  return { textura, halo, sprite, sol, irregular, crateres };
}
