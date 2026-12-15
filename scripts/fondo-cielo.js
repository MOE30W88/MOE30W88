// Cielo real como fondo de las páginas interiores. Si no hay 3D, queda el fondo liso.
// data-raiz indica cómo llegar a la raíz del sitio desde la página que lo usa.
(async () => {
  const canvas = document.querySelector('.fondo-cielo');
  let THREE, renderer;
  try {
    THREE = await import('https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js');
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  } catch (error) {
    console.warn(error);
    return;
  }
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const escena = new THREE.Scene();
  const camara = new THREE.PerspectiveCamera(65, 1, 1, 900);
  camara.lookAt(0, 0, -1); // hacia Géminis y Orión
  const cielo = crearCielo(THREE, renderer.getPixelRatio());
  escena.add(cielo.grupo);

  const dibujar = () => renderer.render(escena, camara);
  function ajustar() {
    renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
    camara.aspect = canvas.clientWidth / canvas.clientHeight;
    camara.updateProjectionMatrix();
    dibujar();
  }
  addEventListener('resize', ajustar);
  ajustar();

  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const reloj = new THREE.Clock();
  renderer.setAnimationLoop(() => {
    cielo.grupo.rotation.y += Math.min(reloj.getDelta(), 0.05) * 0.004;
    dibujar();
  });
})();
