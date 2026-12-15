// Bóveda celeste: estrellas en su posición, brillo y color reales, con constelaciones opcionales.
// El plano de los planetas (XZ) es la eclíptica; +Y es el polo norte eclíptico.
function crearCielo(THREE, densidad) {
  const RAD = Math.PI / 180;
  const OBLICUIDAD = 23.4393 * RAD;
  const RADIO = 400;

  function posicion(ra, dec, radio = RADIO) {
    const a = ra * RAD, d = dec * RAD;
    const x = Math.cos(d) * Math.cos(a), y = Math.cos(d) * Math.sin(a), z = Math.sin(d); // ecuatorial
    const ye = y * Math.cos(OBLICUIDAD) + z * Math.sin(OBLICUIDAD); // eclíptica
    const ze = z * Math.cos(OBLICUIDAD) - y * Math.sin(OBLICUIDAD);
    return new THREE.Vector3(x, ze, -ye).multiplyScalar(radio);
  }

  // Índice B−V → color (misma tabla que la bóveda de Ad Astra)
  const COLORES = [[-.3, 155, 176, 255], [0, 202, 215, 255], [.4, 248, 247, 255], [.8, 255, 233, 196], [1.2, 255, 204, 142], [1.8, 255, 160, 110]];
  function color(bv) {
    let i = 0;
    while (i < COLORES.length - 2 && bv > COLORES[i + 1][0]) i++;
    const a = COLORES[i], b = COLORES[i + 1];
    const f = Math.min(1, Math.max(0, (bv - a[0]) / (b[0] - a[0])));
    return [1, 2, 3].map(k => (a[k] + (b[k] - a[k]) * f) / 255);
  }

  const n = ESTRELLAS.length / 4;
  const lugares = new Float32Array(n * 3), tonos = new Float32Array(n * 3), tamanos = new Float32Array(n), brillos = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const [ra, dec, mag, bv] = ESTRELLAS.slice(i * 4, i * 4 + 4);
    posicion(ra, dec).toArray(lugares, i * 3);
    tonos.set(color(bv), i * 3);
    tamanos[i] = Math.max(1.4, 1.6 + (5.6 - mag) * .8);
    brillos[i] = Math.min(1, .42 + (5.6 - mag) * .18);
  }
  const geo = new THREE.BufferGeometry();
  [['position', lugares, 3], ['tono', tonos, 3], ['tam', tamanos, 1], ['brillo', brillos, 1]]
    .forEach(([nombre, datos, k]) => geo.setAttribute(nombre, new THREE.BufferAttribute(datos, k)));
  const estrellas = new THREE.Points(geo, new THREE.ShaderMaterial({
    uniforms: { densidad: { value: densidad } },
    vertexShader: `
      attribute vec3 tono; attribute float tam; attribute float brillo; uniform float densidad;
      varying vec3 c; varying float a;
      void main() {
        c = tono; a = brillo;
        gl_PointSize = tam * densidad;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
      }`,
    fragmentShader: `
      varying vec3 c; varying float a;
      void main() {
        float d = length(gl_PointCoord - .5) * 2.;
        gl_FragColor = vec4(c, a * smoothstep(1., .35, d));
      }`,
    transparent: true,
    depthWrite: false,
  }));

  // Líneas y nombres de las constelaciones, apagados por defecto
  const figuras = new THREE.Group();
  const tramos = [];
  CONSTELACIONES.forEach(([nombre, centro, lineas]) => {
    lineas.forEach(linea => linea.slice(1).forEach((p, i) => tramos.push(posicion(...linea[i]), posicion(...p))));
    const c = document.createElement('canvas');
    c.width = 256; c.height = 40;
    const g = c.getContext('2d');
    g.font = '22px system-ui, sans-serif';
    g.fillStyle = '#9fc4ff';
    g.textAlign = 'center';
    g.fillText(nombre, 128, 28);
    const rotulo = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false }));
    rotulo.position.copy(posicion(...centro));
    rotulo.scale.set(64, 10, 1);
    figuras.add(rotulo);
  });
  figuras.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(tramos),
    new THREE.LineBasicMaterial({ color: '#5c8fe0', transparent: true, opacity: .4 })));
  figuras.visible = false;

  const grupo = new THREE.Group();
  grupo.add(estrellas, figuras);
  return { grupo, figuras };
}
