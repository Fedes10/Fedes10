/*
╭━━━╮╱╱╱╱╭╮╱╱╱╱╱╱╭╮╭━━━╮
┃╭━━╯╱╱╱╱┃┃╱╱╱╱╱╭╯┃┃╭━╮┃
┃╰━━┳━━┳━╯┣━━┳━━╋╮┃┃┃┃┃┃
┃╭━━┫┃━┫╭╮┃┃━┫━━┫┃┃┃┃┃┃┃
┃┃╱╱┃┃━┫╰╯┃┃━╋━━┣╯╰┫╰━╯┃
╰╯╱╱╰━━┻━━┻━━┻━━┻━━┻━━━╯
fedes10.com — script.js · © 2024-2027 Federico Lora · Todos los derechos reservados
*/

// ============================================================
// IDIOMAS
//   - Una página por idioma: https://fedes10.com/ (español) y https://fedes10.com/en/ (inglés).
//     Las dos llegan ya escritas (las genera Herramientas/GenerarIdiomas.py desde idiomas.json),
//     así que aquí no se traduce nada: Google y cualquiera sin JavaScript leen su idioma entero.
//   - El botón de idioma es un ENLACE a la otra página. Al pulsarlo se guarda la elección
//     (localStorage 'fl-lang') y, si otro día se entra por la dirección del otro idioma, se va
//     a la elegida. Sin elección guardada no se redirige a nadie (Google lo desaconseja).
//   - ?lang=es / ?lang=en (los enlaces que ya circulaban) llevan a la página de ese idioma.
//
// SEGURIDAD
//   - Aquí está TODO el JavaScript de la web: el HTML no lleva ni un onclick ni un onerror.
//     Por eso la CSP de nginx puede ser `script-src 'self'`, sin huellas ni 'unsafe-inline'.
// ============================================================

document.addEventListener('DOMContentLoaded', () => {

  const html = document.documentElement;
  const leer = (clave) => { try { return localStorage.getItem(clave); } catch { return null; } };
  const guardar = (clave, valor) => { try { localStorage.setItem(clave, valor); } catch { /* modo privado */ } };


  // ===== Idioma: ¿esta página o la otra? =====
  const idiomaPagina = html.lang === 'en' ? 'en' : 'es';
  const otroIdioma = idiomaPagina === 'en' ? 'es' : 'en';
  const enlaceIdioma = document.getElementById('langToggle');
  const urlDelOtro = () => new URL(enlaceIdioma.getAttribute('href') + location.hash, location.href);

  const pedido = new URLSearchParams(location.search).get('lang');
  const elegido = ['es', 'en'].includes(pedido) ? pedido : leer('fl-lang');
  if (elegido === otroIdioma) {
    location.replace(urlDelOtro());
    return;
  }
  if (pedido) history.replaceState(null, '', location.pathname + location.hash);   // fuera el ?lang

  enlaceIdioma.addEventListener('click', e => {
    e.preventDefault();
    guardar('fl-lang', otroIdioma);
    location.assign(urlDelOtro());          // y en la misma sección en la que estaba
  });


  // ===== Empezar siempre desde arriba =====
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  if (!location.hash) window.scrollTo(0, 0);


  // ===== Cargador =====
  const loader = document.getElementById('pageLoader');
  setTimeout(() => loader.classList.add('hidden'), 700);


  // ===== Tema claro / oscuro =====
  // Por defecto oscuro (el diseño nace ahí). Solo se guarda cuando el visitante lo cambia.
  const themeToggle = document.getElementById('themeToggle');
  html.setAttribute('data-theme', leer('fl-theme') || 'dark');
  themeToggle.addEventListener('click', () => {
    const siguiente = html.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
    html.setAttribute('data-theme', siguiente);
    guardar('fl-theme', siguiente);
  });


  // ===== Imágenes con recambio (antes era un onerror en el HTML) =====
  // data-respaldo="siguiente" → enseña el elemento de al lado · data-respaldo="<id>" → enseña ese
  document.querySelectorAll('img[data-respaldo]').forEach(img => {
    const fallar = () => {
      img.hidden = true;
      const objetivo = img.dataset.respaldo === 'siguiente'
        ? img.nextElementSibling
        : document.getElementById(img.dataset.respaldo);
      if (objetivo) objetivo.hidden = false;
    };
    // Puede haber fallado ANTES de que este script llegara a escucharla
    if (img.complete && img.naturalWidth === 0) fallar();
    else img.addEventListener('error', fallar, { once: true });
  });


  // ===== Barra de navegación =====
  const navbar = document.getElementById('navbar');
  const navToggle = document.getElementById('navToggle');
  const navLinks = document.getElementById('navLinks');
  const scrollTop = document.getElementById('scrollTop');

  const cerrarMenu = () => {
    navToggle.classList.remove('open');
    navLinks.classList.remove('open');
    navToggle.setAttribute('aria-expanded', 'false');
  };
  navToggle.addEventListener('click', () => {
    const abierto = navLinks.classList.toggle('open');
    navToggle.classList.toggle('open', abierto);
    navToggle.setAttribute('aria-expanded', String(abierto));
  });
  navLinks.querySelectorAll('a').forEach(a => a.addEventListener('click', cerrarMenu));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') cerrarMenu(); });

  // Dónde está el visitante: la parte (Currículum, F10…) en el menú, y el apartado en la barra de esa parte
  const secciones = document.querySelectorAll('section[id], header[id]');
  const enlaces = document.querySelectorAll('a[data-section]');
  const enlacesParte = document.querySelectorAll('a[data-parte]');
  let seccionAnterior = '';
  function seccionActiva() {
    let actual = secciones[0];
    secciones.forEach(s => { if (window.scrollY >= s.offsetTop - 160) actual = s; });
    if (actual.id === seccionAnterior) return;
    seccionAnterior = actual.id;
    const caja = actual.closest('div[data-parte]');
    const parte = caja ? caja.dataset.parte : 'hero';
    enlacesParte.forEach(a => a.classList.toggle('active', a.dataset.parte === parte));
    enlaces.forEach(a => {
      const activo = a.dataset.section === actual.id;
      a.classList.toggle('active', activo);
      // En el móvil la barra de apartados no cabe entera: se corre sola para que se vea el de ahora
      const barra = activo && a.closest('.parte-indice-dentro');
      if (barra) barra.scrollTo({ left: a.offsetLeft - (barra.clientWidth - a.offsetWidth) / 2, behavior: 'smooth' });
    });
  }

  const orbes = document.querySelectorAll('.orb');
  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    navbar.classList.toggle('scrolled', y > 60);
    scrollTop.classList.toggle('visible', y > 400);
    seccionActiva();
    // Parallax suave de los círculos del fondo de la cabecera
    if (y < window.innerHeight) orbes.forEach((o, i) => { o.style.transform = `translateY(${y * (0.06 + i * 0.035)}px)`; });
  }, { passive: true });
  seccionActiva();

  scrollTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));


  // ===== Animaciones al aparecer =====
  const observador = new IntersectionObserver(entradas => {
    entradas.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('visible'); observador.unobserve(e.target); }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -30px 0px' });
  document.querySelectorAll('.reveal-up, .reveal-left, .reveal-right').forEach(el => observador.observe(el));


  // ===== Filtros de proyectos =====
  // De entrada se ven seis; los de data-mas salen con «Ver los once proyectos» o al filtrar
  const filtros = document.querySelectorAll('.proj-filtro');
  const tarjetas = document.querySelectorAll('.proj-card');
  const botonMas = document.getElementById('projMas');
  let grupo = 'todos', verTodos = false;
  function pintarProyectos() {
    tarjetas.forEach(t => {
      const entra = grupo === 'todos'
        ? verTodos || !('mas' in t.dataset)
        : t.dataset.cat.split(' ').includes(grupo);
      if (entra && t.hidden) t.classList.add('visible');   // que no se quede invisible esperando al observador
      t.hidden = !entra;
    });
    botonMas.hidden = grupo !== 'todos';
    botonMas.setAttribute('aria-expanded', String(verTodos));
    botonMas.children[0].hidden = verTodos;
    botonMas.children[1].hidden = !verTodos;
  }
  botonMas.addEventListener('click', () => {
    verTodos = !verTodos;
    pintarProyectos();
    if (!verTodos) botonMas.scrollIntoView({ block: 'center' });   // al plegar, no dejar al visitante más abajo
  });
  pintarProyectos();

  // Un enlace a un proyecto de los que no se ven de entrada lo enseña antes de ir
  const irAlDestino = () => {
    const destino = location.hash.length > 1 && document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (!destino || !destino.hidden || !destino.matches('.proj-card')) return;
    grupo = 'todos';
    verTodos = true;
    pintarProyectos();
    destino.scrollIntoView();
  };
  irAlDestino();
  window.addEventListener('hashchange', irAlDestino);

  filtros.forEach(boton => boton.addEventListener('click', () => {
    grupo = boton.dataset.filtro;
    filtros.forEach(b => {
      const activo = b === boton;
      b.classList.toggle('activo', activo);
      b.setAttribute('aria-pressed', String(activo));
    });
    pintarProyectos();
  }));


  // ===== Galerías de imágenes =====
  // Al llegar a la última, la siguiente es una COPIA de la primera puesta al final: se desliza hasta ella como a
  // cualquier otra y, al acabar, se salta sin animación a la primera de verdad, que es idéntica. Así la vuelta no
  // se nota. Antes rebobinaba pasando por todas las fotos hacia atrás (Fede, 22/10/2026: «queda feo»).
  function iniciarGaleria(trackId, dotsId) {
    const track = document.getElementById(trackId);
    const dots = document.getElementById(dotsId);
    if (!track || !dots) return;
    const fotos = Array.from(track.querySelectorAll('.imgss-slide'));
    const n = fotos.length;
    const copia = fotos[0].cloneNode(true);
    copia.classList.add('imgss-copia');
    copia.alt = '';
    copia.setAttribute('aria-hidden', 'true');
    track.appendChild(copia);
    const plegada = track.closest('details');
    let actual = 0, pos = 0, temporizador;

    fotos.forEach((_, i) => {
      const d = document.createElement('button');
      d.type = 'button';
      d.className = 'imgss-dot' + (i === 0 ? ' active' : '');
      d.setAttribute('aria-label', String(i + 1));
      d.addEventListener('click', () => { ir(i); reiniciar(); });
      dots.appendChild(d);
    });

    // Mover el carril a una posición, con su animación o de golpe
    function mover(p, animar) {
      track.style.transition = animar ? '' : 'none';
      pos = p;
      track.style.transform = `translateX(-${p * 100}%)`;
      if (!animar) void track.offsetWidth;      // que el salto se aplique antes de volver a animar
    }

    function ir(i) {
      if (pos === n) mover(0, false);           // estaba en la copia: primero, a la primera de verdad
      if (i < 0) { mover(n, false); i = n - 1; } // hacia atrás desde la primera: se sale de la copia
      if (i >= n) { mover(n, true); actual = 0; } else { mover(i, true); actual = i; }
      dots.querySelectorAll('.imgss-dot').forEach((d, j) => d.classList.toggle('active', j === actual));
      // Las fotos van con loading="lazy": se cargan la que toca y la siguiente
      [actual, actual + 1].forEach(j => { if (fotos[j]) fotos[j].loading = 'eager'; });
      if (actual === n - 1) copia.loading = 'eager';
    }
    track.addEventListener('transitionend', () => { if (pos === n) mover(0, false); });

    const caja = track.closest('.img-slideshow');
    caja.querySelector('.imgss-prev').addEventListener('click', () => { ir(actual - 1); reiniciar(); });
    caja.querySelector('.imgss-next').addEventListener('click', () => { ir(actual + 1); reiniciar(); });
    let x0 = 0;
    caja.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true });
    caja.addEventListener('touchend', e => {
      const d = x0 - e.changedTouches[0].clientX;
      if (Math.abs(d) > 50) { ir(actual + (d > 0 ? 1 : -1)); reiniciar(); }
    });
    caja.addEventListener('mouseenter', () => clearInterval(temporizador));
    caja.addEventListener('mouseleave', arrancar);

    function arrancar() {
      clearInterval(temporizador);
      if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) temporizador = setInterval(() => { if (!plegada || plegada.open) ir(actual + 1); }, 4500);
    }
    function reiniciar() { arrancar(); }
    mover(0, false);
    arrancar();
  }
  iniciarGaleria('trackLogros', 'dotsLogros');
  iniciarGaleria('trackProjects', 'dotsProjects');


  // ===== Lightbox: ampliar una foto de la galería =====
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  let fotosActivas = [], indice = 0;

  const mostrar = i => { indice = (i + fotosActivas.length) % fotosActivas.length; lightboxImg.src = fotosActivas[indice].src; };
  const cerrarLightbox = () => lightbox.classList.remove('show');

  const nav = document.createElement('div');
  nav.className = 'lightbox-nav';
  ['prev', 'next'].forEach(lado => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'lightbox-' + lado;
    b.setAttribute('aria-label', lado === 'prev' ? '←' : '→');
    b.innerHTML = `<i class="fas fa-chevron-${lado === 'prev' ? 'left' : 'right'}" aria-hidden="true"></i>`;
    b.addEventListener('click', e => { e.stopPropagation(); mostrar(indice + (lado === 'prev' ? -1 : 1)); });
    nav.appendChild(b);
  });
  lightbox.appendChild(nav);

  ['trackLogros', 'trackProjects'].forEach(id => {
    const fotos = Array.from(document.querySelectorAll(`#${id} .imgss-slide:not(.imgss-copia)`));
    fotos.forEach((img, i) => img.addEventListener('click', () => {
      fotosActivas = fotos;          // solo las de ESA galería
      mostrar(i);
      lightbox.classList.add('show');
    }));
  });
  document.getElementById('lightboxClose').addEventListener('click', cerrarLightbox);
  lightbox.addEventListener('click', e => { if (e.target === lightbox) cerrarLightbox(); });
  document.addEventListener('keydown', e => {
    if (!lightbox.classList.contains('show')) return;
    if (e.key === 'ArrowLeft') mostrar(indice - 1);
    if (e.key === 'ArrowRight') mostrar(indice + 1);
    if (e.key === 'Escape') cerrarLightbox();
  });


  // ===== Descargar el CV, con la animación de la impresora =====
  document.getElementById('btnDownloadCV').addEventListener('click', () => {
    // El PDF de este idioma: el mismo al que apunta el botón de la barra
    const cv = document.getElementById('btnCvNav').getAttribute('href');
    const enlace = document.createElement('a');
    enlace.href = cv;
    enlace.download = decodeURIComponent(cv.split('/').pop().split('?')[0]);
    enlace.click();
    document.getElementById('printerAnim').classList.add('show');
  });


  // ===== Firma en la consola =====
  console.log('%c Fedes10 · fedes10.com · © 2024-2027 ', 'background:#1447a0;color:#fff;padding:6px 18px;border-radius:4px;font-family:monospace;');

});


// ============================================================
// LOS «USOS» (D-28 y D-29 de la GUIA de CurriculumWeb)
// Qué apartados se ven, qué se pulsa (el CV, las redes, los proyectos, pedir presupuesto)
// y cuánto rato está abierta la página. Cada uno es una petición vacía a /api/uso/…,
// que nginx contesta con un 204 y apunta en el registro de visitas, con la IP.
// Sin cookies ni nada guardado en el navegador: el número de la vista vive solo
// mientras la página está abierta y sirve para juntar los usos de esa misma visita.
// ============================================================
(() => {
  const vista = Math.random().toString(16).slice(2, 10);
  const yaEnviado = new Set();
  const limpio = (t) => String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'sin-nombre';

  const uso = (tipo, nombre, unaVez = true) => {
    const clave = `${tipo}/${limpio(nombre)}`;
    if (unaVez && yaEnviado.has(clave)) return;
    yaEnviado.add(clave);
    try {
      fetch(`/api/uso/${clave}?v=${vista}`, { keepalive: true, cache: 'no-store', credentials: 'omit' })
        .catch(() => {});
    } catch (e) { /* nunca rompe la página */ }
  };

  const zona = (el) => {
    if (el.closest('footer')) return 'pie';
    if (el.closest('nav, .navbar, #navbar')) return 'barra';
    const s = el.closest('section[id], header[id]');
    return s ? s.id : 'pagina';
  };

  const nombreDelClic = (el) => {
    const id = el.id || '';
    if (id === 'btnDownloadCV') return 'cv-boton-descargar';
    if (id === 'btnCvNav') return 'cv-barra';
    if (id === 'themeToggle') return 'tema';
    if (id === 'langToggle') return 'idioma';
    if (id === 'navToggle') return 'menu-movil';
    if (id === 'projMas') return 'proyectos-ver-todos';
    if (el.classList.contains('puerta')) return `puerta-${el.getAttribute('href').slice(1)}`;
    if (el.tagName === 'SUMMARY') {
      const caja = el.closest('details');
      if (caja.dataset.uso) return `abrir-${caja.dataset.uso}`;
      const todas = [...document.querySelectorAll('.faq-item')];
      return `faq-${todas.indexOf(caja) + 1}`;
    }
    const href = el.getAttribute('href') || '';
    if (/\.pdf(\?|$)/i.test(href)) return `cv-${zona(el)}`;
    if (href.startsWith('mailto:')) return `correo-${zona(el)}`;
    if (/linkedin\.com/i.test(href)) return `linkedin-${zona(el)}`;
    if (/github\.com/i.test(href)) return el.classList.contains('proj-link') ? 'proyecto-github' : `github-${zona(el)}`;
    if (el.classList.contains('proj-link')) {
      const tarjeta = el.closest('article[id]');
      return `proyecto-${tarjeta ? tarjeta.id.replace(/^p-/, '') : 'sin-id'}`;
    }
    if (href === '#contacto' && !el.closest('nav, .navbar, #navbar ul')) return `presupuesto-${zona(el)}`;
    if (el.classList.contains('btn-nav-cta')) return 'presupuesto-barra';
    if (/terminos\.html|terms\.html/.test(href)) return 'terminos';
    if (href.startsWith('#')) return `menu-${href.slice(1) || 'inicio'}`;
    if (/^https?:/i.test(href)) {
      try { return `enlace-${new URL(href).hostname.replace(/^www\./, '')}`; } catch (e) { return 'enlace'; }
    }
    return null;
  };

  const empezar = () => {
    // Apartados vistos: cuando cruzan la franja del centro de la pantalla (vale también para los muy altos)
    if ('IntersectionObserver' in window) {
      const vigia = new IntersectionObserver((entradas) => {
        entradas.forEach((e) => {
          if (e.isIntersecting) { uso('seccion', e.target.id); vigia.unobserve(e.target); }
        });
      }, { rootMargin: '-45% 0px -45% 0px' });
      document.querySelectorAll('section[id], header[id]').forEach((s) => vigia.observe(s));
    }

    // Lo que se pulsa (cada clic cuenta, también si se repite)
    document.addEventListener('click', (ev) => {
      const el = ev.target.closest('a, button, summary');
      if (!el) return;
      const nombre = nombreDelClic(el);
      if (nombre) uso('clic', nombre, false);
    }, true);

    // Cuánto rato está abierta y a la vista: a los 15 s, 1, 3 y 10 minutos
    let segundos = 0;
    const marcas = [[15, '15s'], [60, '1min'], [180, '3min'], [600, '10min']];
    const reloj = setInterval(() => {
      if (document.visibilityState !== 'visible') return;
      segundos += 5;
      marcas.forEach(([s, nombre]) => { if (segundos >= s) uso('tiempo', nombre); });
      if (segundos >= 600) clearInterval(reloj);
    }, 5000);
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', empezar);
  else empezar();
})();
