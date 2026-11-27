/* ==========================================================================
   MAIN.JS
   Sitio Ikigai 生き甲斐 · Fase 4, Programación Web (213025)
   Juan David Camelo Zárate · 1019002139 · Grupo 2204

   Todo el JavaScript del sitio vive en este único archivo externo. Lo
   organicé en cinco funciones independientes, una por cada comportamiento,
   y cada una se activa solo si encuentra en la página el elemento que
   necesita. Así el mismo archivo sirve en las once páginas sin que ninguna
   tenga que cargar código que no usa:

     1. iniciarMenu()       menú desplegable de "Los 4 Pilares"
     2. iniciarSlider()     slider de imágenes de la portada
     3. iniciarSaludo()     mensaje de bienvenida según la hora y el idioma
     4. iniciarPortal()     sugerencia de idioma en la página de entrada
     5. recordarIdioma()    guarda el último idioma visitado

   Reglas que me puse para toda la fase:

   - Mejora progresiva. El HTML y el CSS de la Fase 3 siguen funcionando sin
     JavaScript: si el script no carga, el menú principal sigue ahí, el
     slider se ve como cuatro escenas una debajo de otra y el saludo
     simplemente no aparece. El JavaScript agrega, no sostiene.
   - Nada de estilos en línea ni de onclick="" en el HTML. Todo se conecta
     con addEventListener y los estilos se cambian con clases y atributos,
     igual que pidió el tutor en la Fase 2.
   - Texto con textContent y nunca con innerHTML, para no abrir la puerta a
     inyección de HTML aunque hoy todos los textos los escribo yo.
   - Lo que se mueve se puede detener (criterio 2.2.2 de las WCAG) y se
     respeta la preferencia de movimiento reducido del sistema.
   ========================================================================== */

'use strict';

/* Esta línea es lo único que se ejecuta de inmediato, porque el script se
   carga en el <head>. Le avisa al CSS que hay JavaScript disponible y así los
   estilos del menú y del slider se aplican desde el primer pintado. Si esperara
   al final de la carga, la página se vería primero sin esos estilos y luego
   daría un salto. */
document.documentElement.classList.add('js');


/* --------------------------------------------------------------------------
   0. TEXTOS Y DATOS COMPARTIDOS
   -------------------------------------------------------------------------- */

/* El idioma lo toma de la etiqueta lang del documento, que ya trae cada
   página desde la Fase 2. No lo adivino por la URL ni por el navegador: la
   página sabe en qué idioma está escrita. */
const IDIOMA = (document.documentElement.lang || 'es').slice(0, 2) === 'en' ? 'en' : 'es';

/* Todos los textos que escribe el script están juntos aquí, uno por idioma.
   Los del HTML ya vienen traducidos en cada página; estos son los que el
   JavaScript genera por su cuenta. */
const TEXTOS = {
  es: {
    saludo: {
      manana: 'Buenos días',
      tarde: 'Buenas tardes',
      noche: 'Buenas noches'
    },
    pregunta: {
      manana: '¿Qué te da ganas de levantarte hoy?',
      tarde: '¿Qué parte de tu día ha valido la pena hasta ahora?',
      noche: '¿Qué momento de hoy te dio sentido?'
    },
    slider: {
      anterior: 'Anterior',
      siguiente: 'Siguiente',
      pausar: 'Pausar',
      reproducir: 'Reproducir',
      ir: (n) => 'Ir a la diapositiva ' + n,
      controles: 'Controles del carrusel',
      diapositivas: 'Elegir diapositiva'
    },
    portal: {
      navegador: 'Tu navegador está en español, por eso lo destacamos primero.',
      recordado: 'La última vez leíste el sitio en español, por eso lo destacamos primero.'
    }
  },
  en: {
    saludo: {
      manana: 'Good morning',
      tarde: 'Good afternoon',
      noche: 'Good evening'
    },
    pregunta: {
      manana: 'What makes you want to get up today?',
      tarde: 'What part of your day has been worth it so far?',
      noche: 'What moment today gave you a sense of purpose?'
    },
    slider: {
      anterior: 'Previous',
      siguiente: 'Next',
      pausar: 'Pause',
      reproducir: 'Play',
      ir: (n) => 'Go to slide ' + n,
      controles: 'Carousel controls',
      diapositivas: 'Choose slide'
    },
    portal: {
      navegador: 'Your browser is set to English, so we highlighted it first.',
      recordado: 'Last time you read the site in English, so we highlighted it first.'
    }
  }
};

/* El saludo japonés que acompaña al de la página. Viene con su lectura en
   letras latinas para quien no lee kana. Elegí los tres saludos según la
   franja del día porque en japonés no existe un "buenas" genérico: cada
   franja tiene el suyo. */
const SALUDOS_JA = {
  manana: { kana: 'おはようございます', lectura: 'ohayō gozaimasu' },
  tarde:  { kana: 'こんにちは',         lectura: 'konnichiwa' },
  noche:  { kana: 'こんばんは',         lectura: 'konbanwa' }
};

/* Dónde guardo el último idioma visitado. */
const CLAVE_IDIOMA = 'ikigai-idioma';

/* Leer y escribir en el almacenamiento del navegador puede fallar: en modo
   privado, con las cookies bloqueadas o con el disco lleno. Por eso cada
   acceso va dentro de try/catch y la página funciona igual si falla. */
function leerPreferencia() {
  try { return window.localStorage.getItem(CLAVE_IDIOMA); } catch (error) { return null; }
}

function guardarPreferencia(valor) {
  try { window.localStorage.setItem(CLAVE_IDIOMA, valor); } catch (error) { /* no pasa nada */ }
}


/* --------------------------------------------------------------------------
   1. MENÚ DESPLEGABLE
   Eventos: mouseover y mouseout (los que pide la guía), más click y teclado.

   El menú es un patrón de "navegación con divulgación": el enlace "Los 4
   Pilares" sigue siendo un enlace normal que lleva a su página, y al lado va
   un botón que abre o cierra la lista de los cuatro pilares. Separé las dos
   cosas porque un mismo elemento no puede ser a la vez un enlace y un botón.
   Si el enlace solo abriera el submenú, nadie podría llegar a la página de
   los pilares desde el menú.

   El hover no existe en el celular. Por eso mouseover y mouseout solo actúan
   cuando el dispositivo tiene un puntero con hover real; en pantallas
   táctiles el submenú se abre con el botón, que es lo que funciona ahí.
   -------------------------------------------------------------------------- */

function iniciarMenu() {
  const elementos = document.querySelectorAll('[data-submenu]');
  if (!elementos.length) return;

  const hayHover = window.matchMedia('(hover: hover) and (pointer: fine)');

  elementos.forEach((elemento) => {
    const boton = elemento.querySelector('.navegacion__alternar');
    const panel = elemento.querySelector('.submenu');
    if (!boton || !panel) return;

    const enlaces = Array.from(panel.querySelectorAll('a'));
    let temporizador = null;

    /* El botón viene oculto en el HTML (atributo hidden) porque sin
       JavaScript no serviría para nada. Acá se muestra. */
    boton.hidden = false;

    function abrir() {
      clearTimeout(temporizador);
      panel.classList.add('submenu--abierto');
      boton.setAttribute('aria-expanded', 'true');
    }

    function cerrar() {
      clearTimeout(temporizador);
      panel.classList.remove('submenu--abierto');
      boton.setAttribute('aria-expanded', 'false');
    }

    function estaAbierto() {
      return boton.getAttribute('aria-expanded') === 'true';
    }

    /* Hover: mouseover abre y mouseout cierra. Dos detalles que corregí al
       probarlo:
       - mouseout se dispara también al pasar de un hijo a otro dentro del
         mismo menú. Reviso relatedTarget (a dónde fue el mouse) y solo cierro
         si salió de verdad del elemento; si no, el menú parpadeaba.
       - Cierro con 150 ms de retraso para perdonar el movimiento torpe del
         mouse entre el enlace y el panel; mouseover cancela ese cierre. */
    elemento.addEventListener('mouseover', () => {
      if (hayHover.matches) abrir();
    });

    elemento.addEventListener('mouseout', (evento) => {
      if (!hayHover.matches) return;
      if (evento.relatedTarget && elemento.contains(evento.relatedTarget)) return;
      temporizador = setTimeout(cerrar, 150);
    });

    /* Clic en el botón: abre o cierra. Es la vía del celular y del teclado. */
    boton.addEventListener('click', () => {
      if (estaAbierto()) cerrar(); else abrir();
    });

    /* Teclado. Escape cierra y devuelve el foco al botón para que quien
       navega con teclado no quede perdido; las flechas recorren las opciones
       como en cualquier menú. */
    elemento.addEventListener('keydown', (evento) => {
      const enBoton = evento.target === boton;
      const indice = enlaces.indexOf(evento.target);

      if (evento.key === 'Escape' && estaAbierto()) {
        cerrar();
        boton.focus();
        evento.preventDefault();
      } else if (evento.key === 'ArrowDown') {
        if (enBoton) {
          abrir();
          enlaces[0].focus();
          evento.preventDefault();
        } else if (indice > -1) {
          enlaces[(indice + 1) % enlaces.length].focus();
          evento.preventDefault();
        }
      } else if (evento.key === 'ArrowUp' && indice > -1) {
        enlaces[(indice - 1 + enlaces.length) % enlaces.length].focus();
        evento.preventDefault();
      }
    });

    /* Si el foco sale del menú (con Tab, por ejemplo) se cierra solo. */
    elemento.addEventListener('focusout', (evento) => {
      if (!evento.relatedTarget || !elemento.contains(evento.relatedTarget)) cerrar();
    });

    /* Clic fuera del menú: lo cierra. Importa sobre todo en el celular,
       donde no hay mouseout. */
    document.addEventListener('click', (evento) => {
      if (!elemento.contains(evento.target)) cerrar();
    });
  });
}


/* --------------------------------------------------------------------------
   2. SLIDER DE IMÁGENES
   Eventos: setInterval (cambio automático), click (botones) y teclado.

   Se activa en cualquier elemento con data-slider. Los controles no están en
   el HTML: los crea esta función. Es a propósito, porque unos botones que
   no hacen nada cuando falla el JavaScript son peores que no tener botones.

   Decisiones de accesibilidad, que son las que más cuidé:
   - Un slider que se mueve solo tiene que poder detenerse (WCAG 2.2.2). Va
     un botón Pausar/Reproducir, y además se pausa solo cuando el mouse o el
     foco están encima, y cuando la pestaña queda en segundo plano.
   - Con "reducir movimiento" activado en el sistema, el slider no arranca
     solo; la persona lo recorre con los botones.
   - Mientras avanza solo, el contenedor no anuncia los cambios al lector de
     pantalla (aria-live="off"), porque lo interrumpiría cada seis segundos.
     Cuando está en pausa o se maneja a mano, sí los anuncia ("polite").
   - Los selectores numéricos usan número y no solo un punto de color: la
     diapositiva actual se reconoce por el número y por aria-current.
   -------------------------------------------------------------------------- */

function iniciarSlider() {
  document.querySelectorAll('[data-slider]').forEach(crearSlider);
}

function crearSlider(raiz) {
  const vista = raiz.querySelector('.slider__vista');
  const diapositivas = Array.from(raiz.querySelectorAll('.diapositiva'));
  if (!vista || diapositivas.length < 2) return;

  const t = TEXTOS[IDIOMA].slider;
  const total = diapositivas.length;
  const intervalo = Number(raiz.dataset.intervalo) || 6000;
  const reducirMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)');

  let actual = 0;
  let reloj = null;
  /* Tres motivos independientes para que no avance solo. Los llevo por
     separado y no con una sola variable porque se pueden dar a la vez: si
     el usuario pausó y además el mouse pasa por encima, al sacar el mouse
     no debe arrancar. */
  let pausadoPorUsuario = reducirMovimiento.matches;
  let pausadoPorInteraccion = false;

  /* ---- Controles --------------------------------------------------------- */

  const controles = document.createElement('div');
  controles.className = 'slider__controles';
  controles.setAttribute('role', 'group');
  controles.setAttribute('aria-label', t.controles);

  /* Los botones reutilizan las clases .boton de componentes.css, las mismas
     del resto del sitio: 56 px de alto, esquinas rectas y filete de 2 px. */
  function crearBoton(texto, variante) {
    const boton = document.createElement('button');
    boton.type = 'button';
    boton.className = 'boton ' + variante;
    boton.textContent = texto;
    return boton;
  }

  const botonAnterior = crearBoton(t.anterior, 'boton--contorno');
  const botonPausa = crearBoton(t.pausar, 'boton--contorno');
  const botonSiguiente = crearBoton(t.siguiente, 'boton--primario');

  const lista = document.createElement('ol');
  lista.className = 'slider__numeros';
  lista.setAttribute('aria-label', t.diapositivas);

  const botonesNumero = diapositivas.map((_, i) => {
    const item = document.createElement('li');
    const boton = document.createElement('button');
    boton.type = 'button';
    boton.className = 'slider__numero';
    /* El botón muestra "01", "02"... pero el lector de pantalla tiene que oír
       "Ir a la diapositiva 1". Lo resuelvo con un texto solo para lectores
       que va delante del número visible, y no con aria-label: la regla 2.5.3
       de las WCAG pide que el nombre accesible contenga el texto que se ve
       en el botón, y con aria-label="Ir a la diapositiva 1" no contenía "01"
       (axe-core me lo marcó en la primera prueba). */
    const oculto = document.createElement('span');
    oculto.className = 'solo-lectores';
    oculto.textContent = t.ir(i + 1).replace(/\d+$/, '');
    boton.append(oculto, String(i + 1).padStart(2, '0'));
    boton.addEventListener('click', () => { mostrar(i); reiniciarReloj(); });
    item.appendChild(boton);
    lista.appendChild(item);
    return boton;
  });

  controles.append(botonAnterior, botonPausa, botonSiguiente, lista);
  raiz.appendChild(controles);

  /* ---- Mostrar una diapositiva ------------------------------------------ */

  let yaArranco = false;

  function mostrar(indice) {
    actual = (indice + total) % total;
    diapositivas.forEach((diapositiva, i) => {
      /* hidden saca la diapositiva de la vista y del lector de pantalla a la
         vez, que es lo que quiero: no tiene sentido que lea las cuatro. */
      diapositiva.hidden = i !== actual;
      diapositiva.classList.remove('diapositiva--entra');
    });
    /* El fundido de entrada solo se aplica en los cambios, no en la primera
       escena. Si se animara al cargar la página, durante los primeros 0,4 s
       el texto estaría semitransparente y las herramientas de auditoría
       (axe, Lighthouse) medirían un contraste falso y marcarían un error que
       no existe. Lo descubrí con axe-core en la primera prueba. */
    if (yaArranco) {
      void diapositivas[actual].offsetWidth;   // reinicia la animación
      diapositivas[actual].classList.add('diapositiva--entra');
    }
    botonesNumero.forEach((boton, i) => {
      if (i === actual) boton.setAttribute('aria-current', 'true');
      else boton.removeAttribute('aria-current');
    });
  }

  /* ---- Cambio automático con setInterval -------------------------------- */

  function debeCorrer() {
    return !pausadoPorUsuario && !pausadoPorInteraccion && !document.hidden;
  }

  function detenerReloj() {
    if (reloj !== null) {
      clearInterval(reloj);
      reloj = null;
    }
  }

  function reiniciarReloj() {
    detenerReloj();
    if (debeCorrer()) reloj = setInterval(() => mostrar(actual + 1), intervalo);
    /* El anuncio al lector de pantalla depende de si avanza solo. */
    vista.setAttribute('aria-live', reloj === null ? 'polite' : 'off');
    botonPausa.textContent = pausadoPorUsuario ? t.reproducir : t.pausar;
  }

  /* ---- Eventos ----------------------------------------------------------- */

  botonAnterior.addEventListener('click', () => { mostrar(actual - 1); reiniciarReloj(); });
  botonSiguiente.addEventListener('click', () => { mostrar(actual + 1); reiniciarReloj(); });

  botonPausa.addEventListener('click', () => {
    pausadoPorUsuario = !pausadoPorUsuario;
    reiniciarReloj();
  });

  /* Pausa mientras el mouse o el foco están sobre el slider. Quien está
     leyendo el texto de una diapositiva no quiere que se la quiten. */
  raiz.addEventListener('mouseover', () => { pausadoPorInteraccion = true; reiniciarReloj(); });
  raiz.addEventListener('mouseout', (evento) => {
    if (evento.relatedTarget && raiz.contains(evento.relatedTarget)) return;
    pausadoPorInteraccion = false;
    reiniciarReloj();
  });
  raiz.addEventListener('focusin', () => { pausadoPorInteraccion = true; reiniciarReloj(); });
  raiz.addEventListener('focusout', (evento) => {
    if (evento.relatedTarget && raiz.contains(evento.relatedTarget)) return;
    pausadoPorInteraccion = false;
    reiniciarReloj();
  });

  /* Flechas del teclado con el foco dentro del slider. */
  raiz.addEventListener('keydown', (evento) => {
    if (evento.key === 'ArrowLeft') { mostrar(actual - 1); reiniciarReloj(); evento.preventDefault(); }
    if (evento.key === 'ArrowRight') { mostrar(actual + 1); reiniciarReloj(); evento.preventDefault(); }
  });

  /* Deslizar con el dedo. Cuento solo el movimiento horizontal y pido más
     de 40 px para no confundirlo con un desplazamiento de la página. */
  let inicioX = null;
  let inicioY = null;
  vista.addEventListener('touchstart', (evento) => {
    inicioX = evento.changedTouches[0].clientX;
    inicioY = evento.changedTouches[0].clientY;
  }, { passive: true });
  vista.addEventListener('touchend', (evento) => {
    if (inicioX === null) return;
    const dx = evento.changedTouches[0].clientX - inicioX;
    const dy = evento.changedTouches[0].clientY - inicioY;
    inicioX = null;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
      mostrar(dx < 0 ? actual + 1 : actual - 1);
      reiniciarReloj();
    }
  }, { passive: true });

  /* Una pestaña en segundo plano no debería seguir cambiando diapositivas. */
  document.addEventListener('visibilitychange', reiniciarReloj);

  /* Si la persona activa "reducir movimiento" con la página abierta, se
     detiene en el acto. */
  reducirMovimiento.addEventListener('change', (evento) => {
    if (evento.matches) pausadoPorUsuario = true;
    reiniciarReloj();
  });

  /* ---- Arranque ---------------------------------------------------------- */

  mostrar(0);
  yaArranco = true;
  reiniciarReloj();
  raiz.classList.add('slider--listo');
}


/* --------------------------------------------------------------------------
   3. MENSAJE DE BIENVENIDA
   Manipula el DOM con la hora del dispositivo y el idioma de la página.

   Tres franjas: de 5:00 a 11:59 es mañana, de 12:00 a 17:59 es tarde y el
   resto es noche. Corté la tarde a las 18:00 y no a las 19:00 porque en
   Bogotá a esa hora ya oscureció; el saludo tiene que coincidir con lo que
   se ve por la ventana.

   Además del saludo en el idioma de la página va el equivalente japonés,
   con su lectura. Es el ajuste cultural que pide la guía: un sitio sobre el
   ikigai que saluda también en japonés, con el kana marcado como lang="ja"
   para que el lector de pantalla lo pronuncie bien. La pregunta de cada
   franja sale de la idea que dio origen al sitio: en japonés ikigai se
   explica a menudo como "la razón para levantarse por la mañana".
   -------------------------------------------------------------------------- */

function franjaDelDia(fecha) {
  const hora = fecha.getHours();
  if (hora >= 5 && hora < 12) return 'manana';
  if (hora >= 12 && hora < 18) return 'tarde';
  return 'noche';
}

function iniciarSaludo() {
  const contenedor = document.querySelector('[data-saludo]');
  if (!contenedor) return;

  const texto = contenedor.querySelector('.saludo__texto');
  const japones = contenedor.querySelector('.saludo__japones');
  const lectura = contenedor.querySelector('.saludo__lectura');
  const pregunta = contenedor.querySelector('.saludo__pregunta');
  if (!texto || !japones || !lectura || !pregunta) return;

  let franjaActual = null;

  function pintar() {
    const franja = franjaDelDia(new Date());
    if (franja === franjaActual) return;   // no toco el DOM si no cambió nada
    franjaActual = franja;

    texto.textContent = TEXTOS[IDIOMA].saludo[franja] + '.';
    japones.textContent = SALUDOS_JA[franja].kana;
    lectura.textContent = '(' + SALUDOS_JA[franja].lectura + ')';
    pregunta.textContent = TEXTOS[IDIOMA].pregunta[franja];
    contenedor.hidden = false;
  }

  pintar();

  /* Si la persona deja la página abierta, el saludo se corrige solo cuando
     pasa de una franja a otra. Una revisión por minuto es más que
     suficiente. */
  setInterval(pintar, 60000);
}


/* --------------------------------------------------------------------------
   4. PÁGINA DE ENTRADA: SUGERENCIA DE IDIOMA
   Ajusta la navegación según el público.

   La portada no redirige sola, y eso no cambia: la decisión del proyecto es
   que ningún idioma es el principal. Lo que sí hace ahora es destacar primero
   el idioma que la persona probablemente quiere, con este orden de criterio:
   1) el último idioma que ella misma visitó en el sitio; si no hay ninguno,
   2) el idioma de su navegador. Solo cambia cuál de los dos botones es el
   principal. El orden en el HTML no se toca, para no desordenar la lectura
   con lector de pantalla.
   -------------------------------------------------------------------------- */

function iniciarPortal() {
  const portal = document.querySelector('[data-portal]');
  if (!portal) return;

  const botones = {
    es: portal.querySelector('[hreflang="es"]'),
    en: portal.querySelector('[hreflang="en"]')
  };
  const nota = portal.querySelector('[data-sugerencia-idioma]');
  if (!botones.es || !botones.en || !nota) return;

  const recordado = leerPreferencia();
  const delNavegador = (navigator.language || 'es').slice(0, 2) === 'en' ? 'en' : 'es';
  const elegido = (recordado === 'es' || recordado === 'en') ? recordado : delNavegador;
  const motivo = (recordado === 'es' || recordado === 'en') ? 'recordado' : 'navegador';

  /* Los dos botones intercambian de estilo según cuál se destaca. */
  const otro = elegido === 'es' ? 'en' : 'es';
  botones[elegido].classList.add('boton--primario');
  botones[elegido].classList.remove('boton--contorno');
  botones[otro].classList.add('boton--contorno');
  botones[otro].classList.remove('boton--primario');

  nota.textContent = TEXTOS[elegido].portal[motivo];
  nota.setAttribute('lang', elegido);
  nota.hidden = false;
}


/* --------------------------------------------------------------------------
   5. RECORDAR EL IDIOMA
   En las páginas del sitio (no en la portada) guarda el idioma en el que
   está la persona, para que la portada lo destaque la próxima vez.
   -------------------------------------------------------------------------- */

function recordarIdioma() {
  if (document.querySelector('[data-portal]')) return;
  guardarPreferencia(IDIOMA);
}


/* --------------------------------------------------------------------------
   ARRANQUE
   Espero a que el HTML esté leído porque el script está en el <head> y los
   elementos todavía no existen cuando se carga.
   -------------------------------------------------------------------------- */

document.addEventListener('DOMContentLoaded', () => {
  iniciarMenu();
  iniciarSlider();
  iniciarSaludo();
  iniciarPortal();
  recordarIdioma();
});
