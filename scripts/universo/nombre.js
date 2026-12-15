// Efecto del nombre: se dibuja como constelación, se enciende y queda con un destello dorado.
// Con las animaciones desactivadas el nombre se muestra fijo desde el inicio.
const encenderNombre = (() => {
  const titulo = document.querySelector('.titulo h1');
  const nombre = titulo.querySelector('span');
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return () => {};
  titulo.classList.add('espera');
  let hecho = false;

  function constelacion() {
    const ancho = nombre.offsetWidth, alto = nombre.offsetHeight, escala = Math.min(devicePixelRatio, 2);
    const lienzo = document.createElement('canvas');
    lienzo.width = ancho * escala;
    lienzo.height = alto * escala;
    lienzo.setAttribute('aria-hidden', 'true');
    const g = lienzo.getContext('2d');
    g.scale(escala, escala);

    // Se escribe el nombre en el lienzo para elegir estrellas sobre las propias letras
    const estilo = getComputedStyle(nombre);
    g.font = `${estilo.fontWeight} ${estilo.fontSize} ${estilo.fontFamily}`;
    g.letterSpacing = estilo.letterSpacing === 'normal' ? '0px' : estilo.letterSpacing;
    g.textBaseline = 'middle';
    g.fillText(nombre.textContent, 0, alto / 2);
    const pixeles = g.getImageData(0, 0, lienzo.width, lienzo.height).data;
    g.clearRect(0, 0, ancho, alto);
    const separacion = Math.max(3.5, parseFloat(estilo.fontSize) / 12);
    const candidatos = [];
    for (let y = 0; y < alto; y += 2) {
      for (let x = 0; x < ancho; x += 2) {
        if (pixeles[(Math.floor(y * escala) * lienzo.width + Math.floor(x * escala)) * 4 + 3] > 180) candidatos.push([x, y]);
      }
    }
    const estrellas = [];
    candidatos.sort(() => Math.random() - 0.5).forEach(([x, y]) => {
      if (estrellas.every(([a, b]) => Math.hypot(a - x, b - y) > separacion)) estrellas.push([x, y, Math.random()]);
    });
    estrellas.sort((a, b) => a[0] - b[0]); // se encienden de izquierda a derecha

    nombre.append(lienzo);
    const inicio = performance.now();
    (function cuadro(ahora) {
      const t = Math.min(1, (ahora - inicio) / 1800);
      const visibles = Math.floor(estrellas.length * Math.min(1, t / 0.75));
      g.clearRect(0, 0, ancho, alto);
      // contorno tenue para que el nombre se lea mientras llegan las estrellas
      g.lineWidth = 1;
      g.strokeStyle = `rgba(246, 222, 160, ${0.6 * t})`;
      g.strokeText(nombre.textContent, 0, alto / 2);
      g.strokeStyle = 'rgba(233, 198, 117, 0.45)';
      g.lineWidth = 0.7;
      for (let i = 0; i < visibles; i++) {
        const [x, y, brillo] = estrellas[i];
        for (let j = Math.max(0, i - 16); j < i; j++) {
          const [a, b] = estrellas[j];
          if (Math.hypot(a - x, b - y) < separacion * 1.7) {
            g.beginPath();
            g.moveTo(a, b);
            g.lineTo(x, y);
            g.stroke();
          }
        }
        g.fillStyle = '#fff3cf';
        g.beginPath();
        g.arc(x, y, 0.7 + brillo, 0, Math.PI * 2);
        g.fill();
      }
      if (t < 1) return requestAnimationFrame(cuadro);
      titulo.classList.replace('espera', 'encendido');
      lienzo.classList.add('apagado');
      setTimeout(() => lienzo.remove(), 1200);
    })(inicio);
  }

  function encender() {
    if (hecho) return;
    hecho = true;
    constelacion();
  }
  setTimeout(encender, 12000); // por si la entrada no llega a ejecutarse
  return encender;
})();
