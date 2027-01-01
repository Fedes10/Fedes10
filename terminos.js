// fedes10.com · el tema claro u oscuro de la página de términos. © 2024-2027 Fedes10 · fedes10.com
// Se carga en la cabecera SIN defer a propósito: pone el tema antes de que se pinte nada y así no hay fogonazo.
// Usa la misma elección que el resto de la web (localStorage 'fl-theme'); si no hay ninguna, oscuro, como ella.
(() => {
  const raiz = document.documentElement;
  const leer = () => { try { return localStorage.getItem('fl-theme'); } catch { return null; } };
  const poner = (tema) => raiz.setAttribute('data-theme', tema === 'light' ? 'light' : 'dark');
  poner(leer());

  document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('tema').addEventListener('click', () => {
      const siguiente = raiz.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
      poner(siguiente);
      try { localStorage.setItem('fl-theme', siguiente); } catch { /* modo privado */ }
    });
  });
  // Al volver con «atrás», el navegador puede enseñar la página guardada con el tema de antes
  window.addEventListener('pageshow', (e) => { if (e.persisted) poner(leer()); });
})();
