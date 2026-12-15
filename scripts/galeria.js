// Visor de capturas: <dialog> nativo, con flechas y teclado.
const visor = document.querySelector('.visor');
const grande = visor.querySelector('img');
let fotos = [];
let actual = 0;

function mostrar(indice) {
  actual = (indice + fotos.length) % fotos.length;
  grande.src = fotos[actual].src;
  grande.alt = fotos[actual].alt;
}

document.querySelectorAll('.galeria').forEach((galeria) => {
  galeria.addEventListener('click', (evento) => {
    const boton = evento.target.closest('button');
    if (!boton) return;
    fotos = [...galeria.querySelectorAll('img')];
    mostrar(fotos.indexOf(boton.querySelector('img')));
    visor.showModal();
  });
});

visor.addEventListener('click', (evento) => {
  const paso = evento.target.dataset.paso;
  if (paso) mostrar(actual + Number(paso));
  else if (evento.target !== grande) visor.close(); // fondo o botón cerrar
});
visor.addEventListener('keydown', (evento) => {
  if (evento.key === 'ArrowLeft') mostrar(actual - 1);
  if (evento.key === 'ArrowRight') mostrar(actual + 1);
});
