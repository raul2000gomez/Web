/* cosas.info · Cosas con
   La página de las listas compartidas. Elige el almacén (la nube si hay configuración de
   Firebase; si no, el local), enruta según la URL (/con/ o /con/ID) y pinta las vistas:
   inicio, nombre, lista y no-existe. Nada de frameworks: HTML, CSS y este archivo. */

import { PALETA, APP_URL, tono, esColor, esId, colorPara, colorAleatorio, inicial, limpiar, tituloDe, tipoDe, enlaceDe, enProduccion, estaLlena, esDeDos, ordenar } from './util.js?v=2'; // Con versión: un util.js viejo en caché no tiene enProduccion.
import { prepararFoto, fotoDe } from './fotos.js?v=1';
import * as avisos from './avisos.js?v=1';
import { crearAlmacenLocal } from './almacen-local.js?v=6'; // Con versión: el de antes no tiene grupos, novedades, sacar a gente, cambiar el texto ni fotos.

const $ = s => document.querySelector(s);
const raiz = document.documentElement;
const menosMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const el = {
  app: $('#app'),
  volverInicio: $('#volver-inicio'), tituloInicio: $('#titulo-inicio'), abrirCuenta: $('#abrir-cuenta'),
  misListas: $('#mis-listas'), vacioInicio: $('#vacio-inicio'),
  formCrear: $('#form-crear'), anadir: $('#anadir'), prefijoCrear: $('#prefijo-crear'), campoCrear: $('#campo-crear'), confirmarCrear: $('#confirmar-crear'),
  hojaCuenta: $('#hoja-cuenta'), cuentaTexto: $('#cuenta-texto'), entrarGoogle: $('#entrar-google'), salirCuenta: $('#salir-cuenta'), avisoLocal: $('#aviso-local'),
  nombreAntetitulo: $('#nombre-antetitulo'), tituloNombre: $('#titulo-nombre'), nombreAyuda: $('#nombre-ayuda'),
  formNombre: $('#form-nombre'), campoNombre: $('#campo-nombre'), entrar: $('#entrar'),
  tituloLista: $('#titulo-lista'), miembros: $('#miembros'), invitar: $('#invitar'), abrirAjustes: $('#abrir-ajustes'), volver: $('#volver'),
  cosas: $('#cosas'), vacio: $('#vacio'), formCosa: $('#form-cosa'), campoCosa: $('#campo-cosa'), enviar: $('#enviar'),
  formGrupo: $('#form-grupo'), crearGrupo: $('#crear-grupo'), campoGrupo: $('#campo-grupo'), confirmarGrupo: $('#confirmar-grupo'),
  volverGrupo: $('#volver-grupo'), tituloGrupo: $('#titulo-grupo'), editarGrupo: $('#editar-grupo'),
  cosasGrupo: $('#cosas-grupo'), grupoVacio: $('#grupo-vacio'),
  candidatas: $('#candidatas'), listaCandidatas: $('#lista-candidatas'), sinCandidatas: $('#sin-candidatas'), anadirCosas: $('#anadir-cosas'),
  formCosaGrupo: $('#form-cosa-grupo'), campoCosaGrupo: $('#campo-cosa-grupo'), enviarGrupo: $('#enviar-grupo'),
  dictar: $('#dictar'), dictarGrupo: $('#dictar-grupo'), notaDictado: $('#nota-dictado'),
  notaAvisos: $('#nota-avisos'), textoNotaAvisos: $('#texto-nota-avisos'), activarAvisos: $('#activar-avisos'), ahoraNoAvisos: $('#ahora-no-avisos'),
  hojaGrupo: $('#hoja-grupo'), formEditarGrupo: $('#form-editar-grupo'), nombreGrupo: $('#nombre-grupo'), coloresGrupo: $('#colores-grupo'),
  hoja: $('#hoja'), formAjustes: $('#form-ajustes'),
  ajusteNombre: $('#ajuste-nombre'), ajusteColores: $('#ajuste-colores'), ajusteMiNombre: $('#ajuste-mi-nombre'),
  ajusteEtiquetaNombre: $('#ajuste-etiqueta-nombre'),
  personas: $('#personas'), etiquetaPersonas: $('#etiqueta-personas'), listaPersonas: $('#lista-personas'),
  copiarEnlace: $('#copiar-enlace'), entrarGoogleHoja: $('#entrar-google-hoja'), salirLista: $('#salir-lista'), borrarLista: $('#borrar-lista'), hojaNota: $('#hoja-nota'),
  fotoNueva: $('#foto-nueva'), fotoNuevaGrupo: $('#foto-nueva-grupo'), elegirFoto: $('#elegir-foto'),
  hojaFoto: $('#hoja-foto'), tituloHojaFoto: $('#titulo-hoja-foto'), imagenHojaFoto: $('#imagen-hoja-foto'), notaHojaFoto: $('#nota-hoja-foto'),
  cambiarFoto: $('#cambiar-foto'), quitarFoto: $('#quitar-foto'),
  toast: $('#toast'),
  temaMeta: document.querySelectorAll('meta[name="theme-color"]')
};

const ICONO_CHECK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 7 10 16.5 5 12"/></svg>';
const ICONO_FLECHA = '<svg class="flecha" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5.5 15.5 12 9 18.5"/></svg>';
const ICONO_BORRAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M9.5 7V5a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1v2M6.5 7l.8 11.2a2 2 0 0 0 2 1.8h5.4a2 2 0 0 0 2-1.8L17.5 7M10 11v5M14 11v5"/></svg>';
const ICONO_OJO = '<svg class="ojo-abierto" viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.5-6.5 10-6.5S22 12 22 12s-3.5 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>'
  + '<svg class="ojo-cerrado" viewBox="0 0 24 24" aria-hidden="true" hidden><path d="M3 3l18 18M10.6 5.7A11 11 0 0 1 12 5.5c6.5 0 10 6.5 10 6.5a17.6 17.6 0 0 1-3.3 4.1M6.6 6.6A16.8 16.8 0 0 0 2 12s3.5 6.5 10 6.5a10 10 0 0 0 5.4-1.6M9.9 9.9a3 3 0 0 0 4.2 4.2"/></svg>';
const ICONO_QUITAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14"/></svg>';
const ICONO_MAS = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';
const ICONO_CAMARA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.5 8.5A2.5 2.5 0 0 1 6 6h1.9l1.5-2.2h5.2L16.1 6H18a2.5 2.5 0 0 1 2.5 2.5v8.5a2.5 2.5 0 0 1-2.5 2.5H6A2.5 2.5 0 0 1 3.5 17z"/><circle cx="12" cy="12.6" r="3.6"/></svg>';

let almacen = null;
let usuario = null;
let perfil = null;
let pendiente = null;          // { accion: 'crear', nombre, tipo } | { accion: 'unirse', id, lista }

/* Cada apartado es una página: /con/ (con una persona) y /de/ (un grupo alrededor de un tema).
   La página declara su tipo en data-tipo; la lógica es la misma. */
const tipoPagina = el.app.dataset.tipo === 'de' ? 'de' : 'con';
/* La base de la web: vacía en cosas.info; «/Web» si se sirve desde una subcarpeta (GitHub Pages). */
const BASE = (location.pathname.match(/^(.*?)\/(con|de)(?:\/[^/]*)?\/?$/) || ['', ''])[1];
const RUTA_INICIO = `${BASE}/${tipoPagina}/`;

/* Textos que cambian según el tipo (los de la página ya vienen en su HTML). */
const TEXTOS = {
  con: { titulo: 'Cosas con', ejemplo: 'Raúl', creada: 'Lista creada. Pásale el enlace a la otra persona.' },
  de: { titulo: 'Cosas de', ejemplo: 'trabajo', creada: 'Grupo creado. Comparte el enlace con la gente.' }
};
let listaId = null;
let lista = null;
let cosasActuales = new Map(); // id -> datos
let gruposActuales = new Map(); // id -> datos de un grupo de cosas de la lista (el más nuevo primero)
let gruposCargados = false;    // Ya ha llegado la primera lectura de los grupos.
let grupoAbierto = null;       // El grupo cuya página se enseña (vista «grupo»).
const filas = new Map();       // id -> <li> de la lista (sueltas y dentro de los grupos)
const filasGrupo = new Map();  // id de grupo -> <li> de la lista
const filasMiembro = new Map(); // id -> <li> de la página del grupo
const filasCandidata = new Map(); // id -> <li> del desplegable «Añadir cosas»
let candidatasAbiertas = false;
let ultimaAlternancia = -Infinity; // Último toque en «Añadir cosas».
let pararLista = null, pararCosas = null, pararGrupos = null, pararMias = null, pararVistos = null;
let misListas = [];            // Las de este apartado, tal como llegaron (para repintarlas con las novedades).
let vistos = {};               // Lo que has visto de cada lista y grupo (clave → cuándo); ver novedades.
let vistosListos = false;
let colorPrevisualizado = null;

/* El dominio de la app también sirve estas páginas (su netlify.toml las trae de cosas.info): así
   la app instalada las abre como pantallas suyas, sin la barra del navegador. */
const EN_LA_APP = location.origin === new URL(APP_URL).origin;

/* iPhone o iPad en Safari, no en la app de la pantalla de inicio (iPadOS se presenta como un Mac: lo
   delata la pantalla táctil). Ahí Safari y la app guardan sus datos por separado y un enlace nunca
   abre la app: una invitación aceptada en Safari solo llega a la app a través de la cuenta de Google.
   Por eso, al pulsar Entrar, se elige antes la cuenta de Google y luego se entra en la lista con ella. */
const EN_SAFARI_DE_IOS = (/iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1))
  && !(window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true);
/* La lista en la que entrar al volver de Google (sessionStorage: sobrevive a la ida y vuelta, no a cerrar la pestaña). */
const CLAVE_ENTRAR_TRAS_GOOGLE = 'cosascon:entrar-tras-google';

/* El color de fondo que el usuario eligió en la app, el mismo en Cosas con y en Cosas de (una
   lista abierta lleva el suyo, como un grupo en la app). Dentro de la app se lee de sus datos;
   en cosas.info no se puede y queda el azul de la app. El <head> ya lo pinta antes de cargar. */
function fondoDeLaApp() {
  try {
    const datos = JSON.parse(localStorage.getItem('cosas:v1') || 'null');
    const color = datos && datos.ajustes && datos.ajustes.colorFondo;
    return esColor(color) ? color : null;
  } catch (e) { return null; }
}
const FONDO = fondoDeLaApp() || '#2F6FED';

/* ---------- La flecha de arriba a la izquierda ----------
   Si se ha entrado desde la app (sus accesos abren ?desde=app, el navegador dice que se viene
   de ella o la página está en su dominio), la flecha vuelve a la pantalla de inicio de la app.
   Se recuerda durante la sesión, porque al abrir una lista la dirección cambia. Si no, vuelve a
   la portada. */

function prepararVuelta() {
  let desdeApp = EN_LA_APP || new URLSearchParams(location.search).get('desde') === 'app'
    || (document.referrer && document.referrer.indexOf(APP_URL) === 0);
  try {
    if (desdeApp) sessionStorage.setItem('cosascon:desde-app', '1');
    else desdeApp = sessionStorage.getItem('cosascon:desde-app') === '1';
  } catch (e) { /* Sin almacenamiento de sesión: vale con lo que diga la dirección. */ }
  let volverA = `${BASE}/`;
  if (desdeApp) volverA = APP_URL;
  el.volverInicio.href = volverA;
  el.volverInicio.setAttribute('aria-label', desdeApp ? 'Volver a la app Cosas' : 'Volver a la portada de Cosas');
}

/* ---------- Arranque ---------- */

async function arrancar() {
  prepararVuelta();
  const config = window.COSAS_FIREBASE;
  const hayNube = config && config.apiKey && config.projectId && config.appId;
  if (hayNube) {
    try {
      const m = await import('./almacen-firebase.js?v=8'); // Con versión: hacen falta los grupos, las novedades, sacar a gente, cambiar el texto, las fotos y la sesión de los avisos.
      almacen = await m.crearAlmacenFirebase(config);
    } catch (e) {
      console.warn('No se pudo cargar Firebase; se usa el modo local.', e);
    }
  }
  if (!almacen) almacen = crearAlmacenLocal();

  almacen.onEstado(pintarEstado);
  almacen.onUsuario(u => {
    const cambio = !usuario || usuario.uid !== u.uid;
    usuario = u;
    pintarCuenta();
    if (cambio) escucharVistos();
    if (cambio && raiz.dataset.vista === 'inicio') escucharMias();
    /* Si este dispositivo tiene las notificaciones activadas para otra sesión, pasan a esta. */
    if (cambio && almacen.modo === 'nube') avisos.seguir(almacen.sesion());
  });

  await almacen.iniciar();
  /* Si se vuelve de elegir la cuenta de Google para entrar en una lista, se espera a que la sesión sea
     ya la de esa cuenta (solo entonces: no retrasa el resto de las visitas). */
  if (hayEntradaPendiente() && typeof almacen.redireccion === 'function') {
    try { await almacen.redireccion(); } catch (e) { console.warn('Vuelta de Google', e); }
    usuario = almacen.usuario() || usuario;
  }
  perfil = await almacen.leerPerfil();
  if (!perfil && usuario && usuario.nombre) {
    perfil = { nombre: limpiar(usuario.nombre.split(' ')[0], 40), color: colorPara(usuario.nombre) };
    almacen.guardarPerfil(perfil);
  }

  window.addEventListener('popstate', enrutar);
  enrutar();
}

/* ---------- Rutas y vistas ---------- */

function idDeUrl() {
  const m = location.pathname.match(/\/(con|de)\/([A-Za-z0-9]{8,24})\/?$/);
  if (m) return m[2].toLowerCase();
  const q = new URLSearchParams(location.search).get('l');
  return esId(q) ? q : null;
}

function ir(ruta, estado = {}) {
  history.pushState(estado, '', ruta);
  enrutar();
}

function mostrar(nombre) {
  document.querySelectorAll('.vista').forEach(v => v.classList.toggle('activa', v.dataset.vista === nombre));
  raiz.dataset.vista = nombre;
  if (nombre !== 'lista' && nombre !== 'grupo') pintarColor(FONDO);
  window.scrollTo(0, 0);
}

async function enrutar() {
  acabarEdicion(); // Lo que se estaba escribiendo en una fila se guarda antes de que deje de verse.
  cancelarDictado(); // Y lo que se dictaba en una barra se queda en ella, sin seguir escuchando.
  cerrarHoja();
  const id = idDeUrl();
  /* La misma lista, ya abierta: solo se pasa de la lista a uno de sus grupos o al revés. */
  if (id && id === listaId && lista) return mostrarVistaDeLista();
  cerrarLista();
  if (!id) return mostrarInicio();
  /* Si se ha llegado con ?l=ID (así llega desde 404.html en un servidor sin redirecciones), se
     deja la dirección bonita. */
  if (new URLSearchParams(location.search).get('l')) history.replaceState({}, '', `${RUTA_INICIO}${id}`);

  mostrar('cargando');
  let datos = null;
  try { datos = await almacen.leerLista(id); } catch (e) { console.warn('No se pudo leer la lista', e); }
  if (!datos) { document.title = TEXTOS[tipoPagina].titulo; return mostrar('no-existe'); }

  if (!(datos.uids || []).includes(usuario.uid)) {
    /* Las invitaciones se aceptan en el dominio de la app (ahí está la app instalada, y en Android el
       navegador comparte con ella lo guardado): un enlace antiguo de cosas.info lleva allí a quien
       todavía no está en la lista, antes de preguntarle el nombre. */
    if (enProduccion() && !EN_LA_APP) return location.replace(new URL(`${tipoDe(datos)}/${id}`, APP_URL).href);
    /* «Cosas con» es solo para dos: si ya están, la tercera persona no entra. */
    if (estaLlena(datos, usuario.uid)) return mostrarLlena();
    pendiente = { accion: 'unirse', id, lista: datos };
    /* De vuelta de Google tras pulsar Entrar (Safari de iPhone): se termina de entrar sin volver a preguntar. */
    if (entrarTrasGoogle(id) && perfil && perfil.nombre) return entrarEnLista();
    return pedirNombre(datos);
  }
  entrarTrasGoogle(id);
  abrirLista(id, datos);
}

function hayEntradaPendiente() {
  try { return sessionStorage.getItem(CLAVE_ENTRAR_TRAS_GOOGLE) !== null; } catch (e) { return false; }
}

/* ¿Se había pulsado Entrar en esta lista antes de ir a Google? Lo dice una sola vez. */
function entrarTrasGoogle(id) {
  try {
    const pedida = sessionStorage.getItem(CLAVE_ENTRAR_TRAS_GOOGLE);
    sessionStorage.removeItem(CLAVE_ENTRAR_TRAS_GOOGLE);
    return pedida === id;
  } catch (e) { return false; }
}

/* Al entrar en una invitación desde Safari de iPhone o iPad, con la nube y aún sin cuenta, se pasa antes por Google. */
function conGoogleAlEntrar() {
  return EN_SAFARI_DE_IOS && almacen && almacen.modo === 'nube' && usuario && usuario.anonimo;
}

function mostrarLlena() {
  pendiente = null;
  document.title = 'Esta lista ya es de dos';
  mostrar('llena');
}

/* ---------- Inicio ---------- */

function mostrarInicio() {
  document.title = tipoPagina === 'de' ? 'Cosas de · grupos por tema' : 'Cosas con · listas compartidas';
  mostrar('inicio');
  cerrarCampo();
  escucharMias();
  pintarCuenta();
}

/* ---------- Barra «Añadir cosas con / de» ----------
   Como «Crear grupo de cosas» en la app: en reposo la píldora es un botón; al pulsarlo pasa a
   «Cosas con ___» con «Crear» al final. Escape, o salir del campo sin escribir, la devuelve. */

let editando = false;
let ultimaCreacion = -Infinity;
const GUARDA_DOBLE_TOQUE = 400;

function abrirCampo() {
  /* El botón acaba de reaparecer bajo el dedo tras crear: ese toque era el segundo de un doble toque. */
  if (editando || performance.now() - ultimaCreacion < GUARDA_DOBLE_TOQUE) return;
  editando = true;
  el.formCrear.classList.add('editando');
  el.anadir.hidden = true;
  el.prefijoCrear.hidden = false;
  el.campoCrear.hidden = false;
  el.confirmarCrear.hidden = false;
  el.confirmarCrear.disabled = !limpiar(el.campoCrear.value, 40);
  el.campoCrear.focus({ preventScroll: true });
}

function cerrarCampo(enfocar = false) {
  if (!editando) return;
  editando = false;
  el.campoCrear.value = '';
  el.formCrear.classList.remove('editando');
  el.prefijoCrear.hidden = true;
  el.campoCrear.hidden = true;
  el.confirmarCrear.hidden = true;
  el.confirmarCrear.disabled = true;
  el.anadir.hidden = false;
  if (enfocar) el.anadir.focus({ preventScroll: true });
}

/* El enlace de una invitación (de cosas.info o de la app, solo o dentro del mensaje con el que se
   compartió) pegado en «Añadir cosas con / de»: en vez de crear una lista, se abre esa. Es como se
   acepta desde la app una invitación que se abrió en el navegador (en iPhone, los enlaces nunca
   abren la app de la pantalla de inicio). */
function listaDeEnlace(texto) {
  const m = /https?:\/\/([^/\s?#]+)(?:\/[^\s?#]*)?\/(con|de)\/([A-Za-z0-9]{8,24})\/?(?=[?#\s]|$)/.exec(texto || '');
  if (!m) return null;
  const sitios = ['cosas.info', 'www.cosas.info', new URL(APP_URL).host, location.host];
  const id = m[3].toLowerCase();
  return sitios.includes(m[1].toLowerCase()) && esId(id) ? { tipo: m[2], id } : null;
}

function abrirEnlace(enlace) {
  cerrarCampo();
  const ruta = `${BASE}/${enlace.tipo}/${enlace.id}`;
  if (enlace.tipo === tipoPagina) ir(ruta);
  else location.assign(ruta); // Es de la otra página (Cosas con ↔ Cosas de).
}

el.anadir.addEventListener('click', abrirCampo);
el.campoCrear.addEventListener('input', () => {
  const enlace = listaDeEnlace(el.campoCrear.value);
  if (enlace) return abrirEnlace(enlace);
  el.confirmarCrear.disabled = !limpiar(el.campoCrear.value, 40);
});
el.campoCrear.addEventListener('keydown', ev => {
  if (ev.key !== 'Escape') return;
  ev.preventDefault();
  ev.stopPropagation();
  cerrarCampo(true);
});
/* Salir del campo sin haber escrito nada es cancelar (el toque en «Crear» llega antes que esto). */
el.campoCrear.addEventListener('blur', () => { if (!limpiar(el.campoCrear.value, 40)) cerrarCampo(); });

el.formCrear.addEventListener('submit', async ev => {
  ev.preventDefault();
  const enlace = listaDeEnlace(el.campoCrear.value);
  if (enlace) return abrirEnlace(enlace);
  const nombre = limpiar(el.campoCrear.value, 40);
  if (!nombre) return;
  pendiente = { accion: 'crear', nombre, tipo: tipoPagina };
  ultimaCreacion = performance.now();
  cerrarCampo();
  if (!perfil || !perfil.nombre) return pedirNombre(null);
  await crearLista(nombre, tipoPagina);
});

async function crearLista(nombre, tipo) {
  try {
    const id = await almacen.crearLista({ nombre, tipo, color: colorAleatorio(), perfil });
    pendiente = null;
    history.pushState({}, '', `${BASE}/${tipo === 'de' ? 'de' : 'con'}/${id}`);
    await enrutar();
    toast(TEXTOS[tipo === 'de' ? 'de' : 'con'].creada, { icono: true, duracion: 4200 });
  } catch (e) {
    console.error(e);
    toast('No se pudo crear la lista. Inténtalo otra vez.');
    el.entrar.disabled = false;
  }
}

/* ---------- Tus conexiones ----------
   Cada apartado enseña las suyas, como filas de la app: un disco con color e inicial (en una
   lista «con» de dos, los de la otra persona), el nombre y, si hace falta, una línea más. */

const pintadas = new Set();

function datosFila(l) {
  const uids = l.uids || [];
  const miembros = l.miembros || {};
  if (tipoDe(l) === 'con') {
    const otroUid = uids.find(u => u !== usuario.uid);
    const otro = otroUid ? miembros[otroUid] : null;
    const nombre = limpiar((otro && otro.nombre) || l.nombre, 40) || '…';
    return { nombre, color: (otro && otro.color) || l.color, detalle: otroUid ? '' : 'Todavía no ha entrado' };
  }
  const n = uids.length;
  return { nombre: limpiar(l.nombre, 40) || '…', color: l.color, detalle: n <= 1 ? 'Solo tú, de momento' : `${n} personas` };
}

function escucharMias() {
  if (pararMias) { pararMias(); pararMias = null; }
  pararMias = almacen.escucharMisListas(todas => {
    misListas = todas.filter(l => tipoDe(l) === tipoPagina);
    pintarMias();
  });
}

function pintarMias() {
  if (raiz.dataset.vista !== 'inicio') return;
  const listas = misListas;
  el.vacioInicio.hidden = listas.length > 0;
  el.misListas.innerHTML = '';
  listas.forEach(l => {
    const { nombre, color, detalle } = datosFila(l);
    const fondo = esColor(color) ? color : '#F1F3F5';
    const li = document.createElement('li');
    li.className = 'conexion';
    if (pintadas.size && !pintadas.has(l.id)) li.classList.add('nueva');
    const a = document.createElement('a');
    a.className = 'enlace-conexion';
    a.href = `${BASE}/${tipoDe(l)}/${l.id}`;
    a.innerHTML = `<span class="disco" aria-hidden="true"></span><span class="conexion-texto"><span class="conexion-nombre"><span class="conexion-titulo"></span><span class="novedad" hidden></span></span><span class="conexion-detalle"></span></span>${ICONO_FLECHA}`;
    const disco = a.querySelector('.disco');
    disco.textContent = inicial(nombre);
    disco.style.setProperty('--disco', fondo);
    disco.style.setProperty('--disco-tinta', tono(fondo) === 'oscuro' ? '#FFFFFF' : '#0A0A0A');
    a.querySelector('.conexion-titulo').textContent = nombre;
    const nueva = hayNovedad(l);
    a.querySelector('.novedad').hidden = !nueva;
    const det = a.querySelector('.conexion-detalle');
    det.textContent = detalle;
    det.hidden = !detalle;
    a.setAttribute('aria-label', [tituloDe(l, usuario.uid), detalle, nueva ? 'Hay cosas nuevas' : ''].filter(Boolean).join('. '));
    a.addEventListener('click', ev => {
      if (ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey || ev.button !== 0) return;
      ev.preventDefault();
      ir(a.getAttribute('href'));
    });
    li.appendChild(a);
    el.misListas.appendChild(li);
  });
  pintadas.clear();
  listas.forEach(l => pintadas.add(l.id));
}

/* ---------- Novedades: el punto verde ----------
   Cuando otra persona añade una cosa a una de tus listas, sale un punto verde junto a su nombre (y, en la
   app, en el icono de Cosas con o Cosas de); dentro de la lista, junto al grupo de cosas donde está. Se va
   al verlo: al entrar en la lista, o en el grupo (o al desplegarlo con el ojo). Lo visto se guarda en tu
   cuenta (usuarios/{uid}.vistos), así que vale para todos tus dispositivos. */

const ms = v => (v && typeof v.toMillis === 'function') ? v.toMillis() : (typeof v === 'number' ? v : 0);

function escucharVistos() {
  if (pararVistos) { pararVistos(); pararVistos = null; }
  vistos = {};
  vistosListos = false;
  if (!almacen || !usuario) return;
  pararVistos = almacen.escucharVistos((v, listos) => {
    vistos = v;
    vistosListos = listos;
    pintarMias();
    pintarNovedadesDeGrupos();
    marcarLoVisto();
  });
}

/* Desde cuándo es nuevo lo de otros en esa lista (clave: la lista, o «lista~grupo»): lo último que viste ahí,
   cuándo entraste en la lista y cuándo se empezó a llevar la cuenta. */
function vistoHasta(l, clave) {
  const yo = l && l.miembros && usuario ? l.miembros[usuario.uid] : null;
  return Math.max(ms(vistos[clave]), ms(vistos._desde), ms(yo && yo.desde));
}

function hayNovedad(l) {
  const u = l && l.ultima;
  return !!(vistosListos && u && u.por && usuario && u.por !== usuario.uid && ms(u.en) > vistoHasta(l, l.id));
}

function hayNovedadEnGrupo(gid) {
  if (!vistosListos || !lista || !usuario) return false;
  const desde = vistoHasta(lista, `${listaId}~${gid}`);
  return cosasDe(gid).some(c => c.por && c.por !== usuario.uid && ms(c.creada) > desde);
}

function pintarNovedadesDeGrupos() {
  filasGrupo.forEach((li, gid) => { const g = gruposActuales.get(gid); if (g && !li.classList.contains('saliendo')) pintarFilaGrupo(li, g); });
}

const marcados = new Map(); // Clave → cuándo se marcó: mientras llega la respuesta, no se repite.
let temporizadorVisto = 0;

function marcar(clave) {
  const espera = 3000 - (Date.now() - (marcados.get(clave) || 0));
  if (espera > 0) {
    clearTimeout(temporizadorVisto);
    temporizadorVisto = setTimeout(marcarLoVisto, espera + 50);
    return;
  }
  marcados.set(clave, Date.now());
  almacen.marcarVisto(clave);
}

/* Lo que se tiene delante cuenta como visto: la lista (al estar en ella o en uno de sus grupos), el grupo
   abierto y los desplegados con el ojo. Solo con la página a la vista. */
function marcarLoVisto() {
  if (!listaId || !lista || document.visibilityState !== 'visible') return;
  const vista = raiz.dataset.vista;
  if (vista !== 'lista' && vista !== 'grupo') return;
  if (hayNovedad(lista)) marcar(listaId);
  if (vista === 'grupo' && grupoAbierto && hayNovedadEnGrupo(grupoAbierto)) marcar(`${listaId}~${grupoAbierto}`);
  if (vista === 'lista') abiertos.forEach(gid => { if (gruposActuales.has(gid) && hayNovedadEnGrupo(gid)) marcar(`${listaId}~${gid}`); });
}

document.addEventListener('visibilitychange', marcarLoVisto);

/* ---------- Tu cuenta (hoja) ---------- */

function pintarCuenta() {
  if (!almacen) return;
  const nube = almacen.modo === 'nube';
  el.avisoLocal.hidden = nube;
  el.entrarGoogle.hidden = true;
  el.salirCuenta.hidden = true;
  el.entrarGoogleHoja.hidden = true;
  if (!nube) {
    el.cuentaTexto.innerHTML = 'Sin cuenta. Tus listas se guardan en este navegador.';
    return;
  }
  if (!usuario) { el.cuentaTexto.textContent = 'Conectando…'; return; }
  if (usuario.anonimo) {
    el.cuentaTexto.innerHTML = 'Tus listas se guardan en este dispositivo. Para tenerlas también en el ordenador o en otro móvil, entra con Google.';
    el.entrarGoogle.hidden = false;
    el.entrarGoogleHoja.hidden = false;
  } else {
    el.cuentaTexto.innerHTML = '';
    const b = document.createElement('b');
    b.textContent = usuario.nombre || usuario.correo || 'tu cuenta';
    el.cuentaTexto.append('Has entrado como ', b, usuario.correo && usuario.nombre ? ` (${usuario.correo})` : '', '. Tus listas te siguen a cualquier dispositivo.');
    el.salirCuenta.hidden = false;
  }
}

async function entrarConGoogle() {
  try {
    const ok = await almacen.iniciarSesionGoogle(perfil);
    if (!ok) return;
    perfil = await almacen.leerPerfil();
    if (!perfil && usuario && usuario.nombre) {
      perfil = { nombre: limpiar(usuario.nombre.split(' ')[0], 40), color: colorPara(usuario.nombre) };
      almacen.guardarPerfil(perfil);
    }
    toast('Sesión iniciada', { icono: true });
    cerrarHoja();
    enrutar();
  } catch (e) {
    console.error(e);
    if (e && e.code === 'auth/unauthorized-domain') toast('Este dominio no está autorizado en Firebase.');
    else if (e && e.code === 'auth/operation-not-allowed') toast('Activa el acceso con Google en Firebase.');
    else toast('No se pudo entrar con Google.');
  }
}

el.entrarGoogle.addEventListener('click', entrarConGoogle);
el.entrarGoogleHoja.addEventListener('click', entrarConGoogle);

el.salirCuenta.addEventListener('click', async () => {
  try {
    await almacen.cerrarSesion();
    perfil = null;
    toast('Sesión cerrada', { icono: true });
  } catch (e) { toast('No se pudo cerrar la sesión.'); }
});

/* ---------- Nombre ---------- */

function pedirNombre(datos) {
  mostrar('nombre');
  const creando = pendiente && pendiente.accion === 'crear';
  el.nombreAntetitulo.textContent = creando ? 'Casi está' : 'Te han invitado';
  let titulo;
  if (creando) {
    titulo = `${TEXTOS[pendiente.tipo].titulo} ${pendiente.nombre}`;
  } else if (tipoDe(datos) === 'con' && datos.miembros && datos.miembros[datos.creadaPor] && datos.miembros[datos.creadaPor].nombre) {
    /* A quien invitan a una lista «con» se le enseña con quién: «Cosas con Ana». */
    titulo = `Cosas con ${limpiar(datos.miembros[datos.creadaPor].nombre, 40)}`;
  } else {
    titulo = tituloDe(datos);
  }
  el.tituloNombre.textContent = titulo;
  el.nombreAyuda.textContent = creando
    ? 'Di cómo te llamas para que en la lista se sepa quién añade cada cosa. Solo lo preguntamos una vez.'
    : conGoogleAlEntrar()
      ? 'Di cómo te llamas y, al entrar, elige tu cuenta de Google: así la lista llega también a tu app Cosas.'
      : 'Di cómo te llamas para que se sepa quién añade cada cosa.';
  document.title = el.tituloNombre.textContent;
  el.campoNombre.value = perfil && perfil.nombre ? perfil.nombre : (usuario && usuario.nombre ? usuario.nombre.split(' ')[0] : '');
  el.entrar.disabled = !limpiar(el.campoNombre.value, 40);
  el.campoNombre.focus();
}

el.campoNombre.addEventListener('input', () => { el.entrar.disabled = !limpiar(el.campoNombre.value, 40); });

el.formNombre.addEventListener('submit', async ev => {
  ev.preventDefault();
  const nombre = limpiar(el.campoNombre.value, 40);
  if (!nombre || !pendiente) return;
  const usados = pendiente.lista ? Object.values(pendiente.lista.miembros || {}).map(m => m.color) : [];
  perfil = { nombre, color: (perfil && perfil.color && !usados.includes(perfil.color)) ? perfil.color : colorPara(nombre, usados) };
  almacen.guardarPerfil(perfil);
  el.entrar.disabled = true;
  if (pendiente.accion === 'crear') {
    try {
      await crearLista(pendiente.nombre, pendiente.tipo);
    } catch (e) {
      console.error(e);
      el.entrar.disabled = false;
    }
    return;
  }
  if (conGoogleAlEntrar()) {
    /* Safari de iPhone: primero la cuenta de Google (la página se va y vuelve), luego se entra con ella. */
    try {
      sessionStorage.setItem(CLAVE_ENTRAR_TRAS_GOOGLE, pendiente.id);
      await almacen.iniciarSesionGoogle(perfil, { porRedireccion: true });
      return;
    } catch (e) {
      /* Si no se puede ir a Google, se entra igualmente (la lista se queda en este navegador). */
      console.warn('No se pudo ir a Google', e);
      try { sessionStorage.removeItem(CLAVE_ENTRAR_TRAS_GOOGLE); } catch (err) { /* Nada. */ }
    }
  }
  await entrarEnLista();
});

/* Entra en la lista pendiente con el perfil (nombre y color) y la abre. */
async function entrarEnLista() {
  const datos = pendiente && pendiente.lista;
  try {
    await almacen.unirse(pendiente.id, perfil);
    pendiente = null;
    await enrutar();
    toast('Ya estás en la lista', { icono: true });
  } catch (e) {
    if (e && e.message === 'lista-llena') return mostrarLlena();
    console.error(e);
    if (raiz.dataset.vista !== 'nombre' && datos) pedirNombre(datos);
    toast('No se pudo entrar en la lista.');
    el.entrar.disabled = false;
  }
}

/* ---------- Lista ----------
   Como la lista de la app: arriba los grupos de cosas (el más nuevo primero), luego las cosas sueltas
   pendientes y al final las hechas. El ojo de un grupo despliega sus cosas bajo su fila (lo abierto se
   recuerda en este dispositivo); su nombre lleva a su página (#grupo/ID). */

const CLAVE_ABIERTOS = 'cosascon:grupos-abiertos';
let abiertos = new Set();       // Grupos desplegados de la lista abierta (en este dispositivo).
let ultimoMovimiento = -Infinity; // Último borrar, quitar o añadir: la fila vecina sube bajo el dedo.

function leerAbiertos(id) {
  try {
    const todos = JSON.parse(localStorage.getItem(CLAVE_ABIERTOS) || '{}') || {};
    return new Set(Array.isArray(todos[id]) ? todos[id] : []);
  } catch (e) { return new Set(); }
}

function guardarAbiertos() {
  try {
    const todos = JSON.parse(localStorage.getItem(CLAVE_ABIERTOS) || '{}') || {};
    todos[listaId] = [...abiertos].filter(gid => gruposActuales.has(gid));
    localStorage.setItem(CLAVE_ABIERTOS, JSON.stringify(todos));
  } catch (e) { /* Sin almacenamiento: se olvida al salir. */ }
}

function abrirLista(id, datos) {
  listaId = id;
  lista = datos;
  cosasActuales = new Map();
  gruposActuales = new Map();
  gruposCargados = false;
  abiertos = leerAbiertos(id);
  [filas, filasGrupo, filasMiembro, filasCandidata].forEach(m => m.clear());
  grandes.clear();
  soltarFotoDeBarra('lista');
  soltarFotoDeBarra('grupo');
  el.cosas.innerHTML = '';
  el.cosasGrupo.innerHTML = '';
  el.listaCandidatas.innerHTML = '';
  el.vacio.hidden = true;

  pararLista = almacen.escucharLista(id, l => {
    if (!l) { cerrarLista(); document.title = TEXTOS[tipoPagina].titulo; mostrar('no-existe'); return; }
    if (!(l.uids || []).includes(usuario.uid)) { cerrarLista(); ir(RUTA_INICIO); toast(tipoPagina === 'de' ? 'Ya no estás en ese grupo.' : 'Ya no estás en esa lista.'); return; }
    lista = l;
    pintarLista(l);
    marcarLoVisto();
  });
  pararCosas = almacen.escucharCosas(id, cosas => {
    cosasActuales = new Map(cosas.map(c => [c.id, c]));
    pintar();
  });
  pararGrupos = almacen.escucharGrupos(id, grupos => {
    gruposActuales = new Map(grupos.map(g => [g.id, g]));
    gruposCargados = true;
    pintar();
  });

  mostrarVistaDeLista();
  if (raiz.dataset.vista === 'lista' && window.matchMedia('(pointer: fine)').matches) el.campoCosa.focus();
  avisos.quitarDeLista(id); // Lo que avisaban sus avisos ya se está viendo.
}

function cerrarLista() {
  acabarEdicion();
  cancelarDictado();
  if (pararLista) { pararLista(); pararLista = null; }
  if (pararCosas) { pararCosas(); pararCosas = null; }
  if (pararGrupos) { pararGrupos(); pararGrupos = null; }
  cerrarCandidatas();
  cerrarCampoGrupo();
  listaId = null;
  lista = null;
  grupoAbierto = null;
  colorPrevisualizado = null;
}

/* La barra de estado del móvil, del color de la página. */
function pintarTema(color) {
  el.temaMeta.forEach(m => { m.content = color; });
}

/* Casi negro: oscurecer ya no se distingue (la fila de un grupo se aclara; con.css). */
function esProfundo(hex) {
  if (!esColor(hex)) return false;
  const canal = i => {
    const v = parseInt(hex.substr(i, 2), 16) / 255;
    return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * canal(1) + 0.7152 * canal(3) + 0.0722 * canal(5) < 0.03;
}

function pintarColor(color) {
  raiz.style.setProperty('--fondo', color);
  raiz.dataset.tono = tono(color);
  if (esProfundo(color)) raiz.dataset.fondo = 'profundo';
  else delete raiz.dataset.fondo;
  pintarTema(color);
}

/* Lo de la lista en sí: título, color, miembros y botones. */
function pintarLista(l) {
  const titulo = tituloDe(l, usuario.uid);
  el.tituloLista.textContent = titulo;
  if (raiz.dataset.vista === 'lista') {
    document.title = titulo;
    pintarColor(colorPrevisualizado || l.color || '#2F6FED');
  } else if (raiz.dataset.vista === 'grupo') {
    pintarPaginaGrupo(false); // Sin color propio, el grupo lleva el de la lista.
  }

  el.miembros.innerHTML = '';
  const uids = l.uids || [];
  uids.forEach(u => {
    const m = (l.miembros || {})[u];
    if (!m) return;
    const chip = document.createElement('span');
    chip.className = 'miembro';
    chip.innerHTML = '<span class="avatar" aria-hidden="true"></span><span></span>';
    const av = chip.querySelector('.avatar');
    av.textContent = inicial(m.nombre);
    av.style.setProperty('--avatar', m.color || '#2F6FED');
    av.style.setProperty('--avatar-tinta', tono(m.color || '#2F6FED') === 'oscuro' ? '#fff' : '#0A0A0A');
    chip.lastElementChild.textContent = u === usuario.uid ? 'Tú' : m.nombre;
    chip.title = m.nombre;
    el.miembros.appendChild(chip);
  });

  el.borrarLista.hidden = l.creadaPor !== usuario.uid;
  if (el.hoja.classList.contains('abierta')) pintarPersonas();
  /* Con las dos personas dentro, «Cosas con» ya no admite a nadie: sin invitar. */
  el.invitar.hidden = esDeDos(l);
  /* Las cosas llevan el avatar de quien las añadió: si cambia un nombre o color, se repintan. */
  [filas, filasMiembro, filasCandidata].forEach(m => m.forEach((li, cid) => { const c = cosasActuales.get(cid); if (c) actualizarFila(li, c); }));
  pintarNotaAvisos();
}

/* ---------- Notificaciones ----------
   Cuando alguien añade una cosa, la función de avisos de la app avisa a la demás gente de la lista en los dispositivos
   donde activó las notificaciones (js/avisos.js). Quien llega por un enlace no pasa por los ajustes de la app, así
   que la lista se lo ofrece aquí mismo mientras haya alguien más en ella: solo donde se puede (el dominio de la app,
   en un navegador con avisos) y hasta que se activan o se dice «Ahora no». */

let activandoAvisos = false;

function pintarNotaAvisos() {
  if (activandoAvisos) return; // Hasta que acabe, el botón dice lo que está haciendo.
  const otros = lista && usuario ? (lista.uids || []).filter(u => u !== usuario.uid) : [];
  const ver = otros.length > 0 && almacen.modo === 'nube' && avisos.estado() === 'apagados' && !avisos.dejadoParaLuego();
  if (ver) {
    /* En «Cosas con», la otra persona por su nombre. */
    const otro = tipoDe(lista) === 'con' && otros.length === 1 ? limpiar(((lista.miembros || {})[otros[0]] || {}).nombre, 40) : '';
    el.textoNotaAvisos.textContent = `¿Quieres que te avisemos cuando ${otro || 'alguien'} añada una cosa?`;
  } else if (el.notaAvisos.contains(document.activeElement)) {
    el.tituloLista.focus({ preventScroll: true }); // El foco no se queda en un botón que desaparece.
  }
  el.notaAvisos.hidden = !ver;
}

async function alActivarAvisos() {
  if (activandoAvisos) return;
  const sesion = almacen.sesion ? almacen.sesion() : null;
  if (!sesion) { toast('No se pudieron activar las notificaciones.'); return; }
  activandoAvisos = true;
  el.activarAvisos.textContent = 'Activando…';
  el.activarAvisos.setAttribute('aria-busy', 'true');
  try {
    /* Sin esperar nada antes: el permiso solo se pregunta mientras dura el toque (iPhone y iPad). */
    if (await avisos.activar(sesion)) toast('Notificaciones activadas', { icono: true });
    else if (avisos.estado() === 'bloqueados') toast('Sin permiso no te podemos avisar. Puedes darlo en los ajustes del móvil o del navegador.', { duracion: 4500 });
  } catch (e) {
    console.warn('Activar notificaciones', e);
    toast('No se pudieron activar las notificaciones.');
  } finally {
    activandoAvisos = false;
    el.activarAvisos.textContent = 'Sí, avísame';
    el.activarAvisos.removeAttribute('aria-busy');
    pintarNotaAvisos();
  }
}

el.activarAvisos.addEventListener('click', alActivarAvisos);
el.ahoraNoAvisos.addEventListener('click', () => {
  avisos.dejarParaLuego();
  pintarNotaAvisos();
  toast('Puedes activarlas cuando quieras en los ajustes de la app.', { duracion: 4000 });
});
/* Al volver a la página, el permiso puede haber cambiado (en los ajustes del móvil) y los avisos de la lista abierta ya se ven. */
document.addEventListener('visibilitychange', () => {
  if (document.hidden || !lista) return;
  pintarNotaAvisos();
  avisos.quitarDeLista(listaId);
});
/* Activadas (o «Ahora no») en otra pestaña o en los ajustes de la app. */
window.addEventListener('storage', ev => {
  if (lista && (ev.key === null || ev.key === 'cosas:avisos' || ev.key === 'cosascon:avisos-ahora-no')) pintarNotaAvisos();
});

/* El grupo de una cosa, si existe (una cosa de un grupo borrado vuelve a estar suelta). */
function grupoDe(c) {
  return c.grupo && gruposActuales.has(c.grupo) ? c.grupo : null;
}

function cosasDe(gid) {
  return ordenar([...cosasActuales.values()].filter(c => grupoDe(c) === gid));
}

function pintar() {
  if (!listaId) return;
  pintarNivel();
  if (raiz.dataset.vista === 'grupo') pintarPaginaGrupo();
  marcarLoVisto();
  /* La cosa que se estaba escribiendo se ha ido (la han borrado, o ha pasado a otro grupo), o su fila ha cambiado
     de sitio y el navegador le ha quitado el foco: lo escrito se guarda y la edición acaba. */
  if (edicion && (!edicion.texto.isConnected || edicion.texto.closest('.saliendo') || document.activeElement !== edicion.texto)) {
    const fila = edicion.texto.closest('.fila');
    if (fila) fila.classList.remove('escribiendo');
    acabarEdicion();
  }
}

/* ---------- Cambiar el texto de una cosa ----------
   Como en la app: se toca el texto y se escribe ahí mismo (editable, solo texto: lo pegado llega sin
   formato). Intro, o salir de él, lo guarda; Escape lo deja como estaba, y vacío también (para quitar
   una cosa está la papelera). Mientras se escribe, la fila lleva un aro y las barras de abajo se
   apartan (con.css: data-editando), que el teclado ya ocupa ese sitio. Cualquiera de la lista puede
   cambiar cualquier cosa, como puede marcarla. */

const EDITABLE = (() => {
  const prueba = document.createElement('p');
  try { prueba.contentEditable = 'plaintext-only'; } catch (e) { return 'true'; } // Navegadores de antes (Firefox hasta 2025).
  return prueba.contentEditable === 'plaintext-only' ? 'plaintext-only' : 'true';
})();

let edicion = null; // { lista, id, texto: el <p> en el que se escribe, escrito: si se ha tocado algo }

const esTextoEditable = n => n instanceof Element && n.matches('.fila .fila-texto[contenteditable]');

/* Lo escrito, como se guarda: en una línea, sin espacios de más y hasta 500 caracteres; '' si no se ha
   tocado. innerText, y no textContent: un salto de línea pegado es un <br> (o un bloque) y separa palabras. */
function textoEscrito() {
  return edicion.escrito ? limpiar(edicion.texto.innerText, 500) : '';
}

/* Guarda lo escrito, si cambia algo. La fila lo enseña ya: si no se pudiera guardar, vuelve a lo de antes. */
function guardarTexto() {
  if (!edicion || edicion.lista !== listaId) return;
  const c = cosasActuales.get(edicion.id);
  const nuevo = textoEscrito();
  if (!c || !nuevo || nuevo === c.texto) return;
  const id = listaId;
  cosasActuales.set(c.id, { ...c, texto: nuevo });
  almacen.cambiarTexto(id, c.id, nuevo).catch(e => {
    console.warn('Texto de la cosa', e);
    toast('No se pudo guardar.');
    const ahora = cosasActuales.get(c.id);
    if (listaId !== id || !ahora || ahora.texto !== nuevo) return;
    cosasActuales.set(c.id, { ...ahora, texto: c.texto });
    pintar();
  });
}

/* Acaba la edición sin guardar: la fila vuelve al texto de la cosa, limpio (sin saltos ni espacios duros). */
function cerrarEdicion() {
  if (!edicion) return;
  const { id, texto } = edicion;
  edicion = null;
  raiz.removeAttribute('data-editando');
  const c = cosasActuales.get(id);
  if (c && texto.textContent !== c.texto) texto.textContent = c.texto;
  if (document.activeElement === texto) texto.blur();
}

function acabarEdicion() {
  guardarTexto();
  cerrarEdicion();
}

for (const contenedor of [el.cosas, el.cosasGrupo]) {
  contenedor.addEventListener('focusin', ev => {
    if (!esTextoEditable(ev.target) || !listaId) return;
    const id = ev.target.closest('.fila').dataset.id;
    if (!cosasActuales.has(id)) return;
    edicion = { lista: listaId, id, texto: ev.target, escrito: false };
    raiz.setAttribute('data-editando', '');
    cancelarDictado(); // La barra se aparta: lo dictado se queda en ella, sin seguir escuchando.
    ev.target.closest('.fila').classList.add('escribiendo'); // Con la cámara al lado (con.css).
  });
  /* Si el foco va del texto a la cámara de su fila (el tabulador lleva ahí), la fila sigue marcada: si no, la
     cámara se escondería antes de recibirlo. */
  contenedor.addEventListener('focusout', ev => {
    const { target: saliente, relatedTarget: entrante } = ev;
    const fila = saliente instanceof Element && saliente.matches('.fila-texto, .poner-foto') ? saliente.closest('.fila') : null;
    const sigue = fila && entrante instanceof Element && fila.contains(entrante) && entrante.matches('.fila-texto, .poner-foto');
    if (fila && !sigue) fila.classList.remove('escribiendo');
    if (edicion && saliente === edicion.texto) acabarEdicion();
  });
  /* Tocar la cámara no le quita el foco al texto: si se lo quitara, la cámara se escondería bajo el dedo. */
  contenedor.addEventListener('mousedown', ev => { if (ev.target.closest('.poner-foto')) ev.preventDefault(); });
  contenedor.addEventListener('input', ev => { if (edicion && ev.target === edicion.texto) edicion.escrito = true; });
  contenedor.addEventListener('keydown', ev => {
    if (!edicion || ev.target !== edicion.texto || ev.isComposing) return;
    if (ev.key === 'Escape') {
      ev.preventDefault();
      ev.stopPropagation(); // Solo deshace lo escrito: lo demás (el desplegable, una hoja) sigue como estaba.
      edicion.escrito = false;
      acabarEdicion();
    } else if (ev.key === 'Enter') {
      ev.preventDefault();
      acabarEdicion();
    }
  });
  /* Un salto de línea (el Intro del teclado del móvil, que no siempre dice qué tecla es) también lo guarda. */
  contenedor.addEventListener('beforeinput', ev => {
    if (!edicion || ev.target !== edicion.texto) return;
    if (ev.inputType !== 'insertParagraph' && ev.inputType !== 'insertLineBreak') return;
    ev.preventDefault();
    acabarEdicion();
  });
}
/* Si la página se va (o pasa a segundo plano) con algo a medio escribir, se guarda sin salir de la fila. */
window.addEventListener('pagehide', guardarTexto);
document.addEventListener('visibilitychange', () => { if (document.hidden) guardarTexto(); });

function botonFinal(accion) {
  if (accion === 'quitar') return `<button type="button" class="borrar quitar" data-accion="quitar" aria-label="Quitar del grupo">${ICONO_QUITAR}</button>`;
  if (accion === 'anadir') return `<button type="button" class="borrar mas" data-accion="anadir" aria-label="Añadir al grupo">${ICONO_MAS}</button>`;
  return `<button type="button" class="borrar" data-accion="borrar" aria-label="Eliminar">${ICONO_BORRAR}</button>`;
}

/* Una fila de cosa: en la lista (con «borrar»), en la página de un grupo (con «quitar») o en el
   desplegable de «Añadir cosas» (sin check y con «añadir»). Salvo en el desplegable, su texto se
   cambia tocándolo (ver «Cambiar el texto de una cosa», abajo). */
function crearFila(c, accion = 'borrar') {
  const li = document.createElement('li');
  li.className = accion === 'anadir' ? 'fila candidata' : 'fila';
  li.dataset.id = c.id;
  const check = accion === 'anadir' ? '' : `<button type="button" class="hecho" data-accion="alternar" aria-pressed="false" aria-label="Marcar como hecha">${ICONO_CHECK}</button>`;
  const editable = accion === 'anadir' ? '' : ` contenteditable="${EDITABLE}" enterkeyhint="done" autocapitalize="sentences"`;
  /* Su foto (si la tiene) y, mientras se escribe en ella sin foto, la cámara para ponérsela (con.css). */
  const foto = accion === 'anadir' ? ''
    : `<button type="button" class="poner-foto" data-accion="poner-foto" aria-label="Añadir foto">${ICONO_CAMARA}</button>`
      + '<button type="button" class="foto-cosa" data-accion="ver-foto" aria-label="Ver la foto" hidden><img alt=""></button>';
  li.innerHTML = `${check}<p class="fila-texto"${editable}></p>${foto}<span class="avatar" hidden></span>${botonFinal(accion)}`;
  actualizarFila(li, c);
  return li;
}

function actualizarFila(li, c) {
  const texto = li.querySelector('.fila-texto');
  /* Lo que se está escribiendo no se pisa con lo que llega (de otra persona, o de la nube). */
  if (texto.textContent !== c.texto && !(edicion && edicion.texto === texto)) texto.textContent = c.texto;
  const hecha = !!c.hecha;
  li.classList.toggle('hecha', hecha);
  const botonFoto = li.querySelector('.foto-cosa');
  if (botonFoto) {
    const foto = fotoDe(c.foto);
    li.classList.toggle('con-foto', !!foto);
    botonFoto.hidden = !foto;
    const imagen = botonFoto.querySelector('img');
    if (foto && imagen.getAttribute('src') !== foto.mini) imagen.src = foto.mini;
    else if (!foto && imagen.hasAttribute('src')) imagen.removeAttribute('src');
  }
  const boton = li.querySelector('.hecho');
  if (boton) {
    boton.setAttribute('aria-pressed', hecha ? 'true' : 'false');
    boton.setAttribute('aria-label', hecha ? 'Marcar como pendiente' : 'Marcar como hecha');
  }
  const av = li.querySelector('.avatar');
  const m = lista && lista.miembros ? lista.miembros[c.por] : null;
  const ajena = c.por && c.por !== usuario.uid;
  av.hidden = !ajena;
  if (ajena) {
    const nombre = m ? m.nombre : 'Alguien';
    av.textContent = inicial(nombre);
    av.title = `Añadida por ${nombre}`;
    av.style.setProperty('--avatar', (m && m.color) || '#6C757D');
    av.style.setProperty('--avatar-tinta', tono((m && m.color) || '#6C757D') === 'oscuro' ? '#fff' : '#0A0A0A');
  }
}

function pintarOjo(ojo, abierto) {
  ojo.setAttribute('aria-expanded', String(abierto));
  ojo.setAttribute('aria-label', abierto ? 'Ocultar cosas del grupo' : 'Ver cosas del grupo');
  ojo.querySelector('.ojo-abierto').toggleAttribute('hidden', abierto);
  ojo.querySelector('.ojo-cerrado').toggleAttribute('hidden', !abierto);
}

let contadorPliegues = 0;

function crearFilaGrupo(g) {
  const li = document.createElement('li');
  li.className = 'grupo-fila';
  li.dataset.id = g.id;
  contadorPliegues += 1;
  const pliegue = `pliegue-${contadorPliegues}`;
  li.innerHTML = `<div class="fila fila-grupo"><button type="button" class="ojo" data-accion="ver" aria-controls="${pliegue}">${ICONO_OJO}</button>`
    + '<p class="fila-texto"><a class="enlace-grupo" href="#"><span class="nombre-grupo"></span><span class="novedad" hidden></span></a></p>'
    + `<button type="button" class="borrar" data-accion="borrar-grupo" aria-label="Eliminar grupo">${ICONO_BORRAR}</button></div>`
    + `<div class="pliegue" id="${pliegue}" hidden><ul class="anidada" role="list"></ul><p class="nota grupo-vacio" hidden>Este grupo está vacío.</p></div>`;
  li.querySelector('.pliegue').hidden = !abiertos.has(g.id);
  pintarFilaGrupo(li, g);
  return li;
}

function pintarFilaGrupo(li, g) {
  const enlace = li.querySelector('.enlace-grupo');
  const nombre = li.querySelector('.nombre-grupo');
  if (nombre.textContent !== g.nombre) nombre.textContent = g.nombre;
  enlace.href = `${RUTA_INICIO}${listaId}#grupo/${g.id}`;
  const nueva = hayNovedadEnGrupo(g.id);
  li.querySelector('.novedad').hidden = !nueva;
  enlace.setAttribute('aria-label', nueva ? `${g.nombre}. Hay cosas nuevas` : g.nombre);
  const color = esColor(g.color) ? g.color : null;
  li.querySelector('.ojo').classList.toggle('con-color', !!color);
  li.style.setProperty('--color-grupo', color || 'transparent');
  li.style.setProperty('--tinta-grupo', color && tono(color) === 'claro' ? '#0A0A0A' : '#FFFFFF');
  pintarOjo(li.querySelector('.ojo'), abiertos.has(g.id));
}

function aparecer(li) {
  li.classList.add('nueva');
  li.addEventListener('animationend', () => li.classList.remove('nueva'), { once: true });
}

/* Se va con su animación y sale del documento al terminar. */
function retirar(li) {
  if (menosMovimiento || !li.isConnected) { li.remove(); return; }
  li.classList.add('saliendo');
  setTimeout(() => li.remove(), 180);
}

/* La fila de «c» dentro de «contenedor»: la misma si ya estaba ahí; si estaba en otro sitio, una nueva. */
function filaEn(mapa, c, contenedor, crear, nuevas) {
  const existente = mapa.get(c.id);
  if (existente && existente.parentElement === contenedor && !existente.classList.contains('saliendo')) {
    actualizarFila(existente, c);
    return existente;
  }
  if (existente && !existente.classList.contains('saliendo')) existente.remove();
  const li = crear(c);
  mapa.set(c.id, li);
  if (nuevas) aparecer(li);
  return li;
}

/* Deja «elementos» en ese orden dentro del contenedor: mueve solo lo que no está en su sitio, respeta las
   filas que se están yendo y quita las que ya no tocan. */
function colocar(contenedor, elementos) {
  const deseados = new Set(elementos);
  for (const hijo of Array.from(contenedor.children)) {
    if (!deseados.has(hijo) && !hijo.classList.contains('saliendo')) hijo.remove();
  }
  let cursor = contenedor.firstElementChild;
  for (const elemento of elementos) {
    while (cursor && cursor !== elemento && cursor.classList.contains('saliendo')) cursor = cursor.nextElementSibling;
    if (cursor === elemento) { cursor = elemento.nextElementSibling; continue; }
    contenedor.insertBefore(elemento, cursor);
  }
}

/* FLIP: dónde se veía cada fila antes de un cambio, para deslizarla a su sitio nuevo. */
function medir(contenedor) {
  if (menosMovimiento) return null;
  const filasVistas = contenedor.querySelectorAll('li');
  if (filasVistas.length > 150) return null;
  const medidas = new Map();
  filasVistas.forEach(li => medidas.set(li, li.getBoundingClientRect().top));
  return medidas;
}

function deslizar(antes) {
  if (!antes) return;
  const desplazamientos = new Map();
  for (const [li, top] of antes) {
    if (!li.isConnected || li.classList.contains('saliendo')) continue;
    desplazamientos.set(li, top - li.getBoundingClientRect().top);
  }
  for (const [li, d] of desplazamientos) {
    // Una fila anidada ya se mueve con su grupo: solo cuenta lo que se desplaza dentro de él.
    const padre = li.parentElement.closest('li');
    const propio = d - (padre && desplazamientos.has(padre) ? desplazamientos.get(padre) : 0);
    if (Math.abs(propio) > 1) li.animate([{ transform: `translateY(${propio}px)` }, { transform: 'none' }], { duration: 300, easing: 'cubic-bezier(.2,.8,.2,1)' });
  }
}

/* La lista: grupos (con sus cosas dentro) y cosas sueltas. */
function pintarNivel(nuevas = true) {
  const antes = raiz.dataset.vista === 'lista' ? medir(el.cosas) : null;
  for (const [cid, li] of filas) if (!cosasActuales.has(cid)) { filas.delete(cid); retirar(li); }
  for (const [gid, li] of filasGrupo) if (!gruposActuales.has(gid)) { filasGrupo.delete(gid); retirar(li); }

  const grupos = [...gruposActuales.values()];
  const sueltas = cosasDe(null);
  colocar(el.cosas, [
    ...grupos.map(g => {
      const existente = filasGrupo.get(g.id);
      if (existente && !existente.classList.contains('saliendo')) { pintarFilaGrupo(existente, g); return existente; }
      const li = crearFilaGrupo(g);
      filasGrupo.set(g.id, li);
      if (nuevas) aparecer(li);
      return li;
    }),
    ...sueltas.map(c => filaEn(filas, c, el.cosas, crearFila, nuevas))
  ]);
  for (const g of grupos) {
    const li = filasGrupo.get(g.id);
    const anidada = li.querySelector('.anidada');
    const dentro = cosasDe(g.id);
    colocar(anidada, dentro.map(c => filaEn(filas, c, anidada, crearFila, nuevas)));
    li.querySelector('.grupo-vacio').hidden = dentro.length > 0;
  }
  el.vacio.hidden = grupos.length > 0 || cosasActuales.size > 0;
  deslizar(antes);
}

const temporizadoresPliegue = new WeakMap();

/* Despliega o pliega las cosas de un grupo (altura y opacidad; al instante con menos movimiento). */
function plegar(pliegue, abrir) {
  clearTimeout(temporizadoresPliegue.get(pliegue));
  pliegue.classList.remove('plegando', 'oculto');
  pliegue.style.height = '';
  if (menosMovimiento) { pliegue.hidden = !abrir; return; }
  pliegue.hidden = false;
  const alto = `${pliegue.scrollHeight}px`;
  pliegue.style.height = abrir ? '0px' : alto;
  pliegue.classList.add('plegando');
  pliegue.classList.toggle('oculto', abrir);
  void pliegue.offsetHeight;
  pliegue.style.height = abrir ? alto : '0px';
  pliegue.classList.toggle('oculto', !abrir);
  temporizadoresPliegue.set(pliegue, setTimeout(() => {
    pliegue.classList.remove('plegando', 'oculto');
    pliegue.style.height = '';
    pliegue.hidden = !abrir;
  }, 240));
}

function alternarOjo(gid) {
  const li = filasGrupo.get(gid);
  if (!li) return;
  const abrir = !abiertos.has(gid);
  if (abrir) abiertos.add(gid); else abiertos.delete(gid);
  guardarAbiertos();
  pintarOjo(li.querySelector('.ojo'), abrir);
  plegar(li.querySelector('.pliegue'), abrir);
  marcarLoVisto(); // Desplegado, lo nuevo del grupo ya se ve.
}

async function alternar(li, c) {
  const hecha = !c.hecha;
  actualizarFila(li, { ...c, hecha });
  try { await almacen.alternarCosa(listaId, c.id, hecha); }
  catch (e) { actualizarFila(li, c); toast('No se pudo guardar.'); }
}

async function borrarCosa(li, c) {
  const copia = { ...c };
  const id = listaId;
  ultimoMovimiento = performance.now();
  filas.delete(c.id);
  cosasActuales.delete(c.id);
  retirar(li);
  el.vacio.hidden = gruposActuales.size > 0 || cosasActuales.size > 0;
  try {
    const grande = await almacen.borrarCosa(id, c.id, !!fotoDe(c.foto));
    toast('Eliminada', {
      icono: true, accion: 'Deshacer', alAccionar: () => {
        // Si su grupo ya no existe, vuelve suelta.
        if (copia.grupo && !gruposActuales.has(copia.grupo)) copia.grupo = null;
        almacen.restaurarCosa(id, copia, grande).catch(() => toast('No se pudo recuperar.'));
      }
    });
  } catch (e) { toast('No se pudo eliminar.'); }
}

/* Borra el grupo: sus cosas vuelven a la lista. «Deshacer» lo repone con las mismas cosas dentro. */
function borrarGrupo(gid) {
  const g = gruposActuales.get(gid);
  const li = filasGrupo.get(gid);
  if (!g || !li) return;
  const id = listaId;
  const copia = { ...g };
  const dentro = cosasDe(gid).map(c => c.id); // Las que vuelven a la lista (y al grupo, si se deshace).
  ultimoMovimiento = performance.now();
  /* El aviso sale ya (sin esperar a la nube: sin conexión, se guarda al volver). */
  almacen.borrarGrupo(id, gid).catch(e => { console.error(e); toast('No se pudo eliminar el grupo.'); });
  toast('Grupo eliminado', {
    icono: true, accion: 'Deshacer',
    alAccionar: () => almacen.restaurarGrupo(id, copia, dentro).catch(() => toast('No se pudo recuperar.'))
  });
}

function abrirGrupo(gid) {
  if (!gruposActuales.has(gid)) return;
  ir(`${RUTA_INICIO}${listaId}#grupo/${gid}`, { desdeLista: true });
}

el.cosas.addEventListener('click', ev => {
  const enlace = ev.target.closest('.enlace-grupo');
  if (enlace) {
    if (ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey || ev.button !== 0) return;
    ev.preventDefault();
    abrirGrupo(enlace.closest('.grupo-fila').dataset.id);
    return;
  }
  const boton = ev.target.closest('[data-accion]');
  if (!boton || !listaId || boton.closest('.saliendo')) return;
  const accion = boton.dataset.accion;
  if (accion === 'ver') { alternarOjo(boton.closest('.grupo-fila').dataset.id); return; }
  // Al borrar, la fila vecina sube y su botón queda bajo el dedo: el segundo toque no se la lleva.
  if (accion !== 'alternar' && performance.now() - ultimoMovimiento < GUARDA_DOBLE_TOQUE) return;
  if (accion === 'borrar-grupo') { borrarGrupo(boton.closest('.grupo-fila').dataset.id); return; }
  const li = boton.closest('.fila');
  const c = cosasActuales.get(li.dataset.id);
  if (!c) return;
  if (accion === 'alternar') alternar(li, c);
  if (accion === 'borrar') borrarCosa(li, c);
  if (accion === 'poner-foto') elegirFotoParaCosa(c.id);
  if (accion === 'ver-foto') abrirHojaFoto(c.id, boton);
});

/* ---------- Las barras de escribir una cosa (la de la lista y la de la página de un grupo) ----------
   Como en la app, el final de cada barra es un solo hueco: el micrófono con el campo vacío (o mientras escucha)
   y enviar en cuanto hay texto. Nunca los dos a la vez; el que no toca está desactivado, y no se ve (con.css). */

const escrituras = {
  lista: { nombre: 'lista', campo: el.campoCosa, enviar: el.enviar, micro: el.dictar, dictado: false },
  grupo: { nombre: 'grupo', campo: el.campoCosaGrupo, enviar: el.enviarGrupo, micro: el.dictarGrupo, dictado: false }
};
for (const barra of Object.values(escrituras)) {
  barra.pildora = barra.campo.closest('.pildora');
  barra.marcador = barra.campo.placeholder;
}

/* ---------- Dictado ----------
   Se toca el micrófono y lo que se dice va apareciendo en el campo; al callar, se queda ahí para revisarlo y se
   guarda con enviar (o se corrige a mano). Es el reconocimiento de voz del navegador (Chrome, Safari, Edge…): si
   no lo tiene, como Firefox, no hay micrófono. Lo mismo que la app (app/app.js del repositorio cosas). */

const Reconocimiento = window.SpeechRecognition || window.webkitSpeechRecognition;
// Tras stop(), el navegador entrega lo reconocido y avisa con «end»; si no lo hace, se corta.
const ESPERA_FIN_DICTADO = 2500;
// Cuando el dictado acaba por su cuenta, enviar aparece donde estaba el micrófono: el toque que iba a detenerlo
// no debe guardar lo dictado sin haberlo leído (reaccionar lleva más que un doble toque).
const GUARDA_FIN_DICTADO = 500;
// Tras guardar, el micrófono vuelve bajo el dedo: el segundo toque de un doble toque (GUARDA_DOBLE_TOQUE, arriba)
// no empieza a dictar.
const AVISOS_DICTADO = new Map([
  ['not-allowed', 'Permite el micrófono para dictar'],
  ['no-speech', 'No te he oído'],
  ['network', 'El dictado necesita conexión'],
  ['audio-capture', 'No encuentro el micrófono']
]);

let reconocimiento = null;     // Como mucho hay uno vivo.
let dictando = null;           // La barra en la que escribe.
let parandoDictado = false;    // Ya se le ha pedido stop(): solo queda esperar su «end».
let inicioDictado = -Infinity;
let finDictado = -Infinity;    // Último dictado que acabó por su cuenta (final, error o corte por espera).
let ultimoEnvio = -Infinity;
let temporizadorDictado = 0;

/** ¿Tiene el foco por el teclado? (Safari anterior a 15.4 no conoce :focus-visible.) */
function conFocoVisible(elemento) {
  try { return elemento.matches(':focus-visible'); } catch (e) { return false; }
}

function actualizarBarra(barra) {
  const escuchando = reconocimiento !== null && dictando === barra;
  const conTexto = limpiar(barra.campo.value, 500) !== '';
  const focoEnMicro = document.activeElement === barra.micro;
  barra.enviar.disabled = escuchando || !conTexto;
  barra.micro.disabled = conTexto && !escuchando;
  barra.micro.setAttribute('aria-pressed', String(escuchando));
  barra.micro.setAttribute('aria-label', escuchando ? 'Detener dictado' : 'Dictar');
  barra.pildora.classList.toggle('escuchando', escuchando);
  barra.campo.placeholder = escuchando ? 'Te escucho…' : barra.marcador;
  if (!focoEnMicro || escuchando) return;
  // Al acabar de dictar, el foco puesto con el dedo se suelta: la barra en reposo no se queda resaltada.
  // El puesto con el teclado se conserva y, sin micrófono, pasa a enviar.
  if (!conFocoVisible(barra.micro)) barra.micro.blur();
  else if (barra.micro.disabled) barra.enviar.focus({ preventScroll: true });
}

/** Deja la barra vacía, sin dictado ni foto: lo que quedó a medio escribir era para otro grupo. */
function vaciarBarra(nombre) {
  const barra = escrituras[nombre];
  if (dictando === barra) cancelarDictado();
  barra.campo.value = '';
  barra.dictado = false;
  soltarFotoDeBarra(nombre);
  actualizarBarra(barra);
}

/** Lo reconocido, listo para el campo: espacios simples, mayúscula inicial y sin pasar del máximo. */
function textoDictado(bruto) {
  const texto = bruto.replace(/\s+/g, ' ').trim();
  return (texto.charAt(0).toLocaleUpperCase('es-ES') + texto.slice(1)).slice(0, 500).trim();
}

/** Lo que se va entendiendo se escribe en vivo; al terminar queda el texto definitivo. */
function alResultadoDictado(evento) {
  const trozos = Array.from(evento.results, resultado => resultado[0].transcript);
  dictando.campo.value = textoDictado(trozos.join(' '));
  dictando.dictado = true;
  // El campo no tiene el foco y no sigue al texto por sí solo: se enseña lo último que se ha entendido.
  dictando.campo.scrollLeft = dictando.campo.scrollWidth;
}

function alErrorDictado(evento) {
  acabarDictado(true);
  if (evento.error === 'service-not-allowed') avisarDictadoNoDisponible();
  // «aborted» es un corte (propio o del sistema), no un fallo que haya que contar.
  else if (evento.error !== 'aborted') toast(AVISOS_DICTADO.get(evento.error) || 'No se ha podido dictar');
}

/**
 * «service-not-allowed»: el servicio de voz del sistema no está disponible (no es el permiso del micrófono). En la
 * app instalada en iPhone o iPad no lo está nunca: allí el micrófono se retira hasta la próxima vez y queda el
 * dictado del teclado. En los demás casos suele ser un ajuste del dispositivo o del navegador.
 */
function avisarDictadoNoDisponible() {
  if (window.navigator.standalone !== true) {
    const donde = window.matchMedia('(pointer: coarse)').matches ? 'revisa los ajustes del móvil' : 'revisa los ajustes del navegador';
    toast(`El dictado no está disponible: ${donde}`, { duracion: 4000 });
    return;
  }
  toast('Aquí no se puede dictar: usa el micrófono del teclado', { duracion: 4000 });
  for (const barra of Object.values(escrituras)) {
    if (document.activeElement === barra.micro) barra.campo.focus({ preventScroll: true }); // El foco no se queda en un botón que desaparece.
    barra.micro.hidden = true;
  }
  el.notaDictado.hidden = true;
}

/** Suelta el reconocimiento (sin oyentes no queda nada vivo) y devuelve la barra al reposo. */
function soltarDictado(abortar) {
  if (!reconocimiento) return;
  const usado = reconocimiento;
  const barra = dictando;
  reconocimiento = null;
  dictando = null;
  parandoDictado = false;
  clearTimeout(temporizadorDictado);
  usado.removeEventListener('result', alResultadoDictado);
  usado.removeEventListener('error', alErrorDictado);
  usado.removeEventListener('end', terminarDictado);
  if (abortar) {
    try { usado.abort(); } catch (e) { /* Ya había terminado. */ }
  }
  // Lo dictado se revisa desde el principio (si el corte viene de teclear, el cursor manda).
  if (document.activeElement !== barra.campo) barra.campo.scrollLeft = 0;
  actualizarBarra(barra);
}

/**
 * El dictado acaba por su cuenta (final, error o corte por espera): el hueco cambia de botón sin que nadie lo haya
 * tocado, y el toque que llegue enseguida todavía iba dirigido al micrófono que escuchaba.
 */
function acabarDictado(abortar) {
  soltarDictado(abortar);
  finDictado = performance.now();
}

/** Fin natural: el texto reconocido se queda en el campo y se confirma con enviar. */
function terminarDictado() {
  acabarDictado(false);
}

/** Corte silencioso porque ya se está en otra cosa: cambio de vista, página oculta, envío, tecleo o una fila. */
function cancelarDictado() {
  soltarDictado(true);
}

function empezarDictado(barra) {
  barra.campo.blur(); // Dictar no abre el teclado (y lo cierra si estaba abierto).
  try {
    reconocimiento = new Reconocimiento();
    dictando = barra;
    reconocimiento.lang = 'es-ES';
    reconocimiento.interimResults = true;
    reconocimiento.continuous = false;
    reconocimiento.maxAlternatives = 1;
    reconocimiento.addEventListener('result', alResultadoDictado);
    reconocimiento.addEventListener('error', alErrorDictado);
    reconocimiento.addEventListener('end', terminarDictado);
    reconocimiento.start();
  } catch (e) {
    // start() lanza InvalidStateError si el navegador aún no ha soltado un reconocimiento anterior.
    cancelarDictado();
    toast('No se ha podido dictar');
    return;
  }
  inicioDictado = performance.now();
  actualizarBarra(barra);
}

function alPulsarMicro(barra) {
  const ahora = performance.now();
  if (!reconocimiento) {
    // El micrófono en reposo acaba de aparecer bajo el dedo (tras guardar, o tras un dictado que se quedó sin
    // texto): el segundo toque de un doble toque no empieza a dictar.
    if (ahora - ultimoEnvio < GUARDA_DOBLE_TOQUE || ahora - finDictado < GUARDA_DOBLE_TOQUE) return;
    empezarDictado(barra);
    return;
  }
  if (dictando !== barra) return; // Escucha la otra barra (que no se ve): este toque no la detiene.
  // El segundo toque de un doble toque no es un «detener»; y quien insiste mientras para no alarga la espera.
  if (ahora - inicioDictado < GUARDA_DOBLE_TOQUE || parandoDictado) return;
  parandoDictado = true;
  try {
    reconocimiento.stop(); // Entrega lo reconocido hasta ahora y después avisa con «end».
  } catch (e) { /* Ya estaba parando. */ }
  temporizadorDictado = setTimeout(acabarDictado, ESPERA_FIN_DICTADO, true);
}

/* Guarda lo escrito (o dictado) como una cosa: en la página de un grupo, dentro de él. */
async function alEnviar(ev, barra) {
  ev.preventDefault();
  // Enviar acaba de ocupar el sitio del micrófono que escuchaba: ese toque (o Intro) era un «detener».
  if (!reconocimiento && performance.now() - finDictado < GUARDA_FIN_DICTADO) return;
  cancelarDictado();
  const texto = limpiar(barra.campo.value, 500);
  const grupo = barra === escrituras.grupo ? grupoAbierto : null;
  if (!texto || !listaId || (barra === escrituras.grupo && !grupo)) return;
  const foto = soltarFotoDeBarra(barra.nombre);
  const dictado = barra.dictado;
  barra.campo.value = '';
  barra.dictado = false;
  ultimoEnvio = performance.now();
  actualizarBarra(barra);
  // Tras escribir, el campo sigue listo para la siguiente; tras dictar en el móvil, no se abre el teclado.
  if (dictado && !window.matchMedia('(pointer: fine)').matches) barra.campo.blur();
  else barra.campo.focus();
  try { await almacen.anadirCosa(listaId, texto, grupo, foto); }
  catch (e) {
    console.error(e); toast(foto ? 'No se pudo guardar con la foto.' : 'No se pudo guardar.');
    if (dictando === barra) cancelarDictado();
    barra.campo.value = texto;
    barra.dictado = dictado;
    actualizarBarra(barra);
    if (foto) ponerFotoEnBarra(barra.nombre, foto);
  }
}

for (const barra of Object.values(escrituras)) {
  barra.campo.addEventListener('input', () => {
    cancelarDictado(); // Quien teclea ya no dicta; lo reconocido hasta ahora se queda en el campo.
    barra.dictado = false;
    actualizarBarra(barra);
  });
  barra.micro.addEventListener('click', () => alPulsarMicro(barra));
  barra.campo.form.addEventListener('submit', ev => alEnviar(ev, barra));
  barra.micro.hidden = !Reconocimiento;
  actualizarBarra(barra);
}
el.notaDictado.hidden = !Reconocimiento;
// Si la página se va (o pasa a segundo plano), se deja de escuchar: lo dictado se queda en la barra.
window.addEventListener('pagehide', cancelarDictado);
document.addEventListener('visibilitychange', () => { if (document.hidden) cancelarDictado(); });

/* ---------- Fotos: una en cada cosa (js/fotos.js) ----------
   La pequeña va en la cosa y se ve en su fila; la grande se lee al tocarla, en su hoja. Se pone desde la
   cámara de la fila (mientras se escribe en ella) o desde la de la barra (para lo que se va a apuntar). */

let destinoFoto = null;                  // { cid } (una cosa) o { barra: 'lista' | 'grupo' } (lo que se va a apuntar).
const fotosDeBarra = { lista: null, grupo: null };
const camaraDe = barra => (barra === 'grupo' ? el.fotoNuevaGrupo : el.fotoNueva);
let fotoEnHoja = null;                   // { lista, cid, v, abridor } de la que enseña su hoja.
const grandes = new Map();               // Las grandes ya leídas en esta visita: cid → { v, datos, por }.

function elegirFoto(destino) {
  destinoFoto = destino;
  el.elegirFoto.value = '';
  el.elegirFoto.click();
}

function ponerFotoEnBarra(barra, foto) {
  fotosDeBarra[barra] = foto;
  const camara = camaraDe(barra);
  camara.classList.toggle('con-foto', !!foto);
  camara.setAttribute('aria-label', foto ? 'Quitar la foto' : 'Añadir foto');
  const imagen = camara.querySelector('img');
  imagen.hidden = !foto;
  if (foto) imagen.src = foto.mini; else imagen.removeAttribute('src');
}

/* Devuelve la foto puesta en la barra (o null) y la deja libre. */
function soltarFotoDeBarra(barra) {
  const foto = fotosDeBarra[barra];
  if (foto) ponerFotoEnBarra(barra, null);
  return foto;
}

for (const barra of ['lista', 'grupo']) {
  camaraDe(barra).addEventListener('click', () => {
    if (fotosDeBarra[barra]) ponerFotoEnBarra(barra, null);
    else elegirFoto({ barra });
  });
}

el.elegirFoto.addEventListener('change', async () => {
  const archivo = el.elegirFoto.files && el.elegirFoto.files[0];
  const destino = destinoFoto;
  const id = listaId;
  destinoFoto = null;
  if (!archivo || !destino) return;
  let foto;
  try { foto = await prepararFoto(archivo); }
  catch (e) { console.warn('Foto', e); toast('No se ha podido usar esa foto.'); return; }
  finally { el.elegirFoto.value = ''; }
  if (listaId !== id) return; // Se ha salido de la lista mientras tanto.
  if (destino.barra) { ponerFotoEnBarra(destino.barra, foto); return; }
  if (!cosasActuales.has(destino.cid)) return; // La han borrado mientras tanto.
  try {
    await almacen.ponerFoto(id, destino.cid, foto);
    grandes.set(destino.cid, { v: foto.v, datos: foto.datos });
  } catch (e) { console.warn('Foto', e); toast('No se pudo guardar la foto.'); }
});

/* La cámara de una fila: lo escrito se guarda y se elige la foto. */
function elegirFotoParaCosa(cid) {
  const fila = filas.get(cid) || filasMiembro.get(cid);
  if (fila) fila.classList.remove('escribiendo');
  acabarEdicion();
  elegirFoto({ cid });
}

/* La grande de una cosa: la ya leída o la de Firestore. null si no está (o es de otra foto). */
async function fotoGrande(id, cid, v) {
  const leida = grandes.get(cid);
  if (leida && leida.v === v) return leida;
  const grande = await almacen.leerFoto(id, cid).catch(() => null);
  if (!grande || grande.v !== v) return null;
  grandes.set(cid, grande);
  return grande;
}

async function abrirHojaFoto(cid, abridor) {
  const c = cosasActuales.get(cid);
  const foto = c && fotoDe(c.foto);
  if (!foto || document.querySelector('.hoja.abierta')) return;
  const id = listaId;
  fotoEnHoja = { lista: id, cid, v: foto.v, abridor };
  el.tituloHojaFoto.textContent = c.texto;
  el.imagenHojaFoto.alt = `Foto de «${c.texto}»`;
  el.imagenHojaFoto.style.aspectRatio = `${foto.ancho} / ${foto.alto}`;
  el.imagenHojaFoto.src = foto.mini;
  el.imagenHojaFoto.dataset.tamano = 'pequena';
  el.notaHojaFoto.hidden = true;
  abrirPanel(el.hojaFoto, '#titulo-hoja-foto');
  const grande = await fotoGrande(id, cid, foto.v);
  if (!fotoEnHoja || fotoEnHoja.cid !== cid || fotoEnHoja.v !== foto.v || !el.hojaFoto.classList.contains('abierta')) return;
  if (grande) {
    el.imagenHojaFoto.src = grande.datos;
    el.imagenHojaFoto.dataset.tamano = 'grande';
  } else {
    el.notaHojaFoto.textContent = 'La foto en grande aún no ha llegado. Prueba otra vez con conexión.';
    el.notaHojaFoto.hidden = false;
  }
}

/* Al cerrarse la hoja de la foto (cerrarHoja): se vacía y, si toca, el foco vuelve a la foto de la fila. */
function soltarHojaFoto(devolverFoco) {
  const abridor = fotoEnHoja && fotoEnHoja.abridor;
  fotoEnHoja = null;
  el.imagenHojaFoto.removeAttribute('src');
  delete el.imagenHojaFoto.dataset.tamano;
  if (devolverFoco && abridor && abridor.isConnected && !abridor.hidden) abridor.focus({ preventScroll: true });
}

el.cambiarFoto.addEventListener('click', () => {
  if (!fotoEnHoja) return;
  const { cid } = fotoEnHoja;
  cerrarHoja();
  elegirFoto({ cid });
});

el.quitarFoto.addEventListener('click', async () => {
  if (!fotoEnHoja) return;
  const { lista: id, cid } = fotoEnHoja;
  const c = cosasActuales.get(cid);
  const foto = c && fotoDe(c.foto);
  fotoEnHoja.abridor = null; // Su foto se va: el foco, al check de la fila.
  cerrarHoja();
  const check = (filas.get(cid) || filasMiembro.get(cid))?.querySelector('.hecho');
  if (check) check.focus({ preventScroll: true });
  if (!foto) return;
  try {
    const previa = await almacen.quitarFoto(id, cid, foto);
    toast('Foto quitada', previa ? {
      icono: true, accion: 'Deshacer',
      alAccionar: () => { if (listaId === id && cosasActuales.has(cid)) almacen.ponerFoto(id, cid, previa).catch(() => toast('No se pudo recuperar.')); }
    } : { icono: true });
  } catch (e) { console.warn('Foto', e); toast('No se pudo quitar la foto.'); }
});

/* ---------- Barra «Crear grupo de cosas» ----------
   Como en la app: en reposo la píldora es un botón; al pulsarla pasa a campo con «Crear» al final. */

let editandoGrupo = false;
let ultimaCreacionGrupo = -Infinity;

function abrirCampoGrupo() {
  if (editandoGrupo || performance.now() - ultimaCreacionGrupo < GUARDA_DOBLE_TOQUE) return;
  editandoGrupo = true;
  el.formGrupo.classList.add('editando');
  el.crearGrupo.hidden = true;
  el.campoGrupo.hidden = false;
  el.confirmarGrupo.hidden = false;
  el.confirmarGrupo.disabled = !limpiar(el.campoGrupo.value, 60);
  el.campoGrupo.focus({ preventScroll: true });
}

function cerrarCampoGrupo(enfocar = false) {
  if (!editandoGrupo) return;
  editandoGrupo = false;
  el.campoGrupo.value = '';
  el.formGrupo.classList.remove('editando');
  el.campoGrupo.hidden = true;
  el.confirmarGrupo.hidden = true;
  el.confirmarGrupo.disabled = true;
  el.crearGrupo.hidden = false;
  if (enfocar) el.crearGrupo.focus({ preventScroll: true });
}

el.crearGrupo.addEventListener('click', abrirCampoGrupo);
el.campoGrupo.addEventListener('input', () => { el.confirmarGrupo.disabled = !limpiar(el.campoGrupo.value, 60); });
el.campoGrupo.addEventListener('keydown', ev => {
  if (ev.key !== 'Escape') return;
  ev.preventDefault();
  ev.stopPropagation();
  cerrarCampoGrupo(true);
});
/* Salir del campo sin haber escrito nada es cancelar (el toque en «Crear» llega antes que esto). */
el.campoGrupo.addEventListener('blur', () => { if (!limpiar(el.campoGrupo.value, 60)) cerrarCampoGrupo(); });

el.formGrupo.addEventListener('submit', async ev => {
  ev.preventDefault();
  const nombre = limpiar(el.campoGrupo.value, 60);
  if (!nombre || !listaId) return;
  ultimaCreacionGrupo = performance.now();
  el.campoGrupo.value = '';
  el.campoGrupo.blur(); // Cierra el teclado.
  cerrarCampoGrupo();
  try {
    await almacen.crearGrupo(listaId, nombre);
    toast('Grupo creado', { icono: true });
  } catch (e) { console.error(e); toast('No se pudo crear el grupo.'); }
});

/* ---------- Página de un grupo de cosas (#grupo/ID) ---------- */

function grupoDeUrl() {
  const m = /^#grupo\/([A-Za-z0-9_-]{1,40})$/.exec(location.hash);
  return m ? m[1] : null;
}

/* Con la lista ya abierta: la lista o, si la dirección lo pide, la página de uno de sus grupos. */
function mostrarVistaDeLista() {
  const gid = grupoDeUrl();
  if (gid) mostrarGrupo(gid);
  else mostrarLaLista();
}

function mostrarLaLista() {
  const venia = raiz.dataset.vista === 'grupo' ? grupoAbierto : null;
  cerrarCandidatas();
  grupoAbierto = null;
  vaciarBarra('grupo'); // Lo que quedó a medio escribir (y su foto) era para ese grupo.
  mostrar('lista');
  if (lista) pintarLista(lista);
  pintarNivel(false);
  /* De vuelta de un grupo, la lista enseña su fila. */
  const fila = venia && filasGrupo.get(venia);
  if (fila) fila.scrollIntoView({ block: 'center' });
  marcarLoVisto();
}

function mostrarGrupo(gid) {
  cerrarCampoGrupo();
  if (grupoAbierto !== gid) {
    cerrarCandidatas();
    filasMiembro.clear();
    el.cosasGrupo.innerHTML = '';
    vaciarBarra('grupo');
  }
  grupoAbierto = gid;
  mostrar('grupo');
  pintarPaginaGrupo(false);
  el.tituloGrupo.focus({ preventScroll: true });
  marcarLoVisto();
}

function colorDelGrupo(g) {
  return esColor(g.color) ? g.color : ((lista && lista.color) || '#2F6FED');
}

function pintarPaginaGrupo(nuevas = true) {
  if (!listaId || !grupoAbierto) return;
  const g = gruposActuales.get(grupoAbierto);
  if (!g) {
    if (!gruposCargados) return; // Aún llegan: se pinta entonces.
    /* Ya no existe (lo han borrado): a la lista. */
    history.replaceState({}, '', `${RUTA_INICIO}${listaId}`);
    mostrarLaLista();
    toast('Ese grupo ya no existe.');
    return;
  }
  el.tituloGrupo.textContent = g.nombre;
  document.title = g.nombre;
  if (!el.hojaGrupo.classList.contains('abierta')) pintarColor(colorDelGrupo(g));

  const antes = medir(el.cosasGrupo);
  const dentro = cosasDe(g.id);
  const ids = new Set(dentro.map(c => c.id));
  for (const [cid, li] of filasMiembro) if (!ids.has(cid)) { filasMiembro.delete(cid); retirar(li); }
  colocar(el.cosasGrupo, dentro.map(c => filaEn(filasMiembro, c, el.cosasGrupo, x => crearFila(x, 'quitar'), nuevas)));
  el.grupoVacio.hidden = dentro.length > 0;
  deslizar(antes);

  if (candidatasAbiertas) {
    // Solo las cosas sueltas: una que ya está en otro grupo no se ofrece.
    const sueltas = cosasDe(null);
    const libres = new Set(sueltas.map(c => c.id));
    for (const [cid, li] of filasCandidata) if (!libres.has(cid)) { filasCandidata.delete(cid); retirar(li); }
    colocar(el.listaCandidatas, sueltas.map(c => filaEn(filasCandidata, c, el.listaCandidatas, x => crearFila(x, 'anadir'), nuevas)));
    el.sinCandidatas.hidden = sueltas.length > 0;
  }
}

function volverDelGrupo() {
  if (history.state && history.state.desdeLista) { history.back(); return; }
  history.replaceState({}, '', `${RUTA_INICIO}${listaId}`);
  enrutar();
}

el.volverGrupo.addEventListener('click', ev => { ev.preventDefault(); volverDelGrupo(); });

/* «Añadir cosas»: despliega hacia arriba las cosas sueltas de la lista, cada una con «+». */

function abrirCandidatas(conTeclado) {
  candidatasAbiertas = true;
  el.anadirCosas.setAttribute('aria-expanded', 'true');
  filasCandidata.clear();
  el.listaCandidatas.innerHTML = '';
  el.candidatas.hidden = false;
  pintarPaginaGrupo(false);
  el.candidatas.scrollTop = 0;
  /* Con el teclado, el foco pasa al «+» de la primera (o a la nota, si no hay ninguna). */
  if (conTeclado) (el.listaCandidatas.querySelector('.mas') || el.sinCandidatas).focus({ preventScroll: true });
}

function cerrarCandidatas(enfocar = false) {
  if (!candidatasAbiertas) return;
  candidatasAbiertas = false;
  el.anadirCosas.setAttribute('aria-expanded', 'false');
  if (enfocar || el.candidatas.contains(document.activeElement)) el.anadirCosas.focus({ preventScroll: true });
  el.candidatas.hidden = true;
  el.listaCandidatas.innerHTML = '';
  filasCandidata.clear();
}

el.anadirCosas.addEventListener('click', ev => {
  const ahora = performance.now();
  if (ahora - ultimaAlternancia < GUARDA_DOBLE_TOQUE) return;
  ultimaAlternancia = ahora;
  if (candidatasAbiertas) cerrarCandidatas(true);
  else abrirCandidatas(ev.detail === 0);
});

el.listaCandidatas.addEventListener('click', ev => {
  const boton = ev.target.closest('[data-accion="anadir"]');
  if (!boton || boton.closest('.saliendo') || !grupoAbierto) return;
  if (performance.now() - ultimoMovimiento < GUARDA_DOBLE_TOQUE) return;
  const cid = boton.closest('.fila').dataset.id;
  ultimoMovimiento = performance.now();
  almacen.moverCosa(listaId, cid, grupoAbierto).catch(() => toast('No se pudo añadir.'));
});

el.cosasGrupo.addEventListener('click', ev => {
  const boton = ev.target.closest('[data-accion]');
  if (!boton || boton.closest('.saliendo') || !grupoAbierto) return;
  const li = boton.closest('.fila');
  const c = cosasActuales.get(li.dataset.id);
  if (!c) return;
  if (boton.dataset.accion === 'alternar') { alternar(li, c); return; }
  if (boton.dataset.accion === 'poner-foto') { elegirFotoParaCosa(c.id); return; }
  if (boton.dataset.accion === 'ver-foto') { abrirHojaFoto(c.id, boton); return; }
  if (boton.dataset.accion !== 'quitar' || performance.now() - ultimoMovimiento < GUARDA_DOBLE_TOQUE) return;
  /* «−»: la cosa vuelve a la lista, con «Deshacer» mientras se ve el aviso. */
  const id = listaId;
  const gid = grupoAbierto;
  ultimoMovimiento = performance.now();
  almacen.moverCosa(id, c.id, null).catch(() => toast('No se pudo quitar.'));
  toast('Quitado del grupo', {
    icono: true, accion: 'Deshacer',
    alAccionar: () => { if (gruposActuales.has(gid)) almacen.moverCosa(id, c.id, gid).catch(() => toast('No se pudo deshacer.')); }
  });
});

/* ---------- Editar un grupo de cosas (hoja): nombre y color ---------- */

let colorGrupoElegido = null;

function abrirHojaGrupo() {
  const g = gruposActuales.get(grupoAbierto);
  if (!g) return;
  cerrarCandidatas();
  el.nombreGrupo.value = g.nombre;
  colorGrupoElegido = esColor(g.color) ? g.color : null;
  el.coloresGrupo.innerHTML = '';
  [{ color: null, nombre: 'Sin color (el de la lista)' }, ...PALETA].forEach(p => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = p.color ? 'hoja-muestra' : 'hoja-muestra sin-color';
    if (p.color) b.style.setProperty('--muestra', p.color);
    b.dataset.color = p.color || '';
    b.setAttribute('role', 'radio');
    b.setAttribute('aria-label', p.nombre);
    b.setAttribute('aria-pressed', (colorGrupoElegido || '') .toUpperCase() === (p.color || '').toUpperCase() ? 'true' : 'false');
    el.coloresGrupo.appendChild(b);
  });
  abrirPanel(el.hojaGrupo, '#titulo-hoja-grupo');
}

el.editarGrupo.addEventListener('click', abrirHojaGrupo);

el.coloresGrupo.addEventListener('click', ev => {
  const b = ev.target.closest('.hoja-muestra');
  if (!b) return;
  el.coloresGrupo.querySelectorAll('.hoja-muestra').forEach(x => x.setAttribute('aria-pressed', x === b ? 'true' : 'false'));
  colorGrupoElegido = b.dataset.color || null;
  pintarColor(colorGrupoElegido || (lista && lista.color) || '#2F6FED'); // Se ve cómo queda.
});

el.formEditarGrupo.addEventListener('submit', async ev => {
  ev.preventDefault();
  const g = gruposActuales.get(grupoAbierto);
  if (!g) return;
  const nombre = limpiar(el.nombreGrupo.value, 60) || g.nombre;
  try {
    await almacen.actualizarGrupo(listaId, g.id, { nombre, color: colorGrupoElegido });
    cerrarHoja();
    toast('Guardado', { icono: true });
  } catch (e) {
    console.error(e);
    toast('No se pudo guardar.');
  }
});

el.volver.addEventListener('click', ev => { ev.preventDefault(); ir(RUTA_INICIO); });
/* Las flechas de «nombre», «llena» y «no existe» también vuelven a tus listas. */
document.querySelectorAll('[data-volver]').forEach(a => a.addEventListener('click', ev => {
  ev.preventDefault();
  pendiente = null;
  ir(RUTA_INICIO);
}));
/* «Añadir cosas con» fuera del inicio: lleva al inicio con el campo ya abierto. */
document.querySelectorAll('[data-crear]').forEach(b => b.addEventListener('click', () => {
  ir(RUTA_INICIO);
  abrirCampo();
}));

/* ---------- Invitar ---------- */

async function invitar() {
  if (!listaId) return;
  const url = enlaceDe(listaId, tipoDe(lista), BASE);
  /* Un mensaje corto; la tarjeta de la vista previa (og:image de la página) pone el resto. En «Cosas
     con», el nombre es el de quien invita: así se llama la lista para quien la recibe. */
  const mio = limpiar((lista.miembros && lista.miembros[usuario.uid] && lista.miembros[usuario.uid].nombre) || (perfil && perfil.nombre), 40);
  const titulo = tipoDe(lista) === 'con' && mio ? `Cosas con ${mio}` : tituloDe(lista, usuario.uid);
  if (navigator.share) {
    try { await navigator.share({ title: titulo, text: `Te invito a «${titulo}»`, url }); return; }
    catch (e) { if (e && e.name === 'AbortError') return; }
  }
  await copiar(url);
}

async function copiar(texto) {
  try { await navigator.clipboard.writeText(texto); toast('Enlace copiado', { icono: true }); return; }
  catch (e) { /* Sin permiso: se intenta a la antigua. */ }
  try {
    const area = document.createElement('textarea');
    area.value = texto;
    area.setAttribute('readonly', '');
    area.style.cssText = 'position:fixed;opacity:0;pointer-events:none';
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    if (ok) { toast('Enlace copiado', { icono: true }); return; }
  } catch (e) { /* Tampoco. */ }
  toast('No se pudo copiar. El enlace está en los ajustes de la lista.');
}

el.invitar.addEventListener('click', invitar);
el.copiarEnlace.addEventListener('click', () => copiar(enlaceDe(listaId, tipoDe(lista), BASE)));

/* ---------- Ajustes de la lista (hoja) ---------- */

/* Una lista se queda con el tipo con el que se creó («Cosas con» o «Cosas de»): no se cambia aquí. */
function abrirHoja() {
  if (!lista) return;
  const tipo = tipoDe(lista);
  el.ajusteEtiquetaNombre.textContent = `${TEXTOS[tipo].titulo}…`;
  el.ajusteNombre.placeholder = TEXTOS[tipo].ejemplo;
  el.ajusteNombre.value = lista.nombre || '';
  el.ajusteMiNombre.value = perfil ? perfil.nombre : '';
  pintarPersonas();
  el.ajusteColores.innerHTML = '';
  PALETA.forEach(p => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'hoja-muestra';
    b.style.setProperty('--muestra', p.color);
    b.dataset.color = p.color;
    b.setAttribute('role', 'radio');
    b.setAttribute('aria-label', p.nombre);
    b.setAttribute('aria-pressed', (lista.color || '').toUpperCase() === p.color.toUpperCase() ? 'true' : 'false');
    el.ajusteColores.appendChild(b);
  });
  /* Con dos personas en una lista «con» no hay enlace que copiar. */
  el.copiarEnlace.hidden = esDeDos(lista);
  el.hojaNota.innerHTML = '';
  if (esDeDos(lista)) {
    el.hojaNota.textContent = '«Cosas con» es solo para dos y ya estáis los dos: el enlace no admite a nadie más. Si queréis apuntar cosas más gente, cread un grupo en Cosas de.';
  } else if (almacen.modo === 'local') {
    el.hojaNota.textContent = 'Modo local: esta lista solo existe en este navegador y el enlace solo funciona aquí. Cuando la web tenga activada la sincronización, las listas se podrán compartir de verdad.';
  } else {
    const code = document.createElement('code');
    code.textContent = enlaceDe(listaId, tipoDe(lista), BASE);
    el.hojaNota.append('Cualquiera con el enlace puede entrar en la lista: ', code);
  }
  abrirPanel(el.hoja, '#titulo-hoja');
}

/* La gente de la lista, en sus ajustes, solo para quien la creó: las demás personas, cada una con «Eliminar»
   (se confirma tocando dos veces). Quien sale deja de ver la lista al momento; con el enlace podría volver. */
function pintarPersonas() {
  const otros = lista && lista.creadaPor === usuario.uid ? (lista.uids || []).filter(u => u !== usuario.uid) : [];
  el.personas.hidden = otros.length === 0;
  el.etiquetaPersonas.textContent = tipoDe(lista) === 'de' ? 'Gente del grupo' : 'Gente de la lista';
  el.listaPersonas.innerHTML = '';
  otros.forEach(otro => {
    const m = (lista.miembros || {})[otro] || {};
    const nombre = limpiar(m.nombre, 40) || 'Alguien';
    const li = document.createElement('li');
    li.className = 'persona';
    li.innerHTML = '<span class="avatar" aria-hidden="true"></span><span class="persona-nombre"></span><button type="button" class="boton-eliminar"></button>';
    const av = li.querySelector('.avatar');
    av.textContent = inicial(nombre);
    av.style.setProperty('--avatar', m.color || '#6C757D');
    av.style.setProperty('--avatar-tinta', tono(m.color || '#6C757D') === 'oscuro' ? '#fff' : '#0A0A0A');
    li.querySelector('.persona-nombre').textContent = nombre;
    const boton = li.querySelector('.boton-eliminar');
    boton.textContent = 'Eliminar';
    boton.setAttribute('aria-label', `Eliminar a ${nombre}`);
    boton.addEventListener('click', () => confirmarDosVeces(boton, 'Eliminar', async () => {
      if (!listaId) return;
      boton.disabled = true;
      try {
        await almacen.sacar(listaId, otro);
        toast(`${nombre} ya no está en ${tipoDe(lista) === 'de' ? 'el grupo' : 'la lista'}`, { icono: true });
      } catch (e) {
        console.error(e);
        boton.disabled = false;
        toast('No se pudo eliminar.');
      }
    }, '¿Seguro?'));
    el.listaPersonas.appendChild(li);
  });
}

function abrirCuenta() {
  pintarCuenta();
  abrirPanel(el.hojaCuenta, '#titulo-cuenta');
}

function abrirPanel(hoja, titulo) {
  hoja.classList.add('abierta');
  hoja.setAttribute('aria-hidden', 'false');
  el.app.setAttribute('inert', '');
  $(titulo).focus();
}

/* Cierra la hoja que esté abierta (ajustes de la lista o tu cuenta). */
function cerrarHoja() {
  const abierta = document.querySelector('.hoja.abierta');
  if (!abierta) return;
  abierta.classList.remove('abierta');
  abierta.setAttribute('aria-hidden', 'true');
  el.app.removeAttribute('inert');
  if (colorPrevisualizado && lista) { colorPrevisualizado = null; pintarColor(lista.color || '#2F6FED'); }
  colorPrevisualizado = null;
  if (abierta === el.hojaCuenta) el.abrirCuenta.focus({ preventScroll: true });
  if (abierta === el.hojaFoto) soltarHojaFoto(true);
  /* Al cerrar la hoja de un grupo sin guardar, vuelve su color (se veía el elegido). */
  if (abierta === el.hojaGrupo && raiz.dataset.vista === 'grupo') {
    pintarPaginaGrupo(false);
    el.editarGrupo.focus({ preventScroll: true });
  }
}

el.abrirAjustes.addEventListener('click', abrirHoja);
el.abrirCuenta.addEventListener('click', abrirCuenta);
document.querySelectorAll('[data-cerrar-hoja]').forEach(b => b.addEventListener('click', cerrarHoja));
document.addEventListener('keydown', ev => {
  if (ev.key !== 'Escape') return;
  if (document.querySelector('.hoja.abierta')) cerrarHoja();
  else if (candidatasAbiertas) cerrarCandidatas(true);
});

el.ajusteColores.addEventListener('click', ev => {
  const b = ev.target.closest('.hoja-muestra');
  if (!b) return;
  el.ajusteColores.querySelectorAll('.hoja-muestra').forEach(x => x.setAttribute('aria-pressed', x === b ? 'true' : 'false'));
  colorPrevisualizado = b.dataset.color;
  pintarColor(colorPrevisualizado);
});

el.formAjustes.addEventListener('submit', async ev => {
  ev.preventDefault();
  if (!listaId) return;
  const nombre = limpiar(el.ajusteNombre.value, 40) || lista.nombre;
  const color = colorPrevisualizado || lista.color;
  const miNombre = limpiar(el.ajusteMiNombre.value, 40) || (perfil && perfil.nombre);
  const cambios = {};
  if (nombre !== lista.nombre) cambios.nombre = nombre;
  if (color !== lista.color) cambios.color = color;
  try {
    if (Object.keys(cambios).length) await almacen.actualizarLista(listaId, cambios);
    if (perfil && miNombre !== perfil.nombre) {
      perfil = { ...perfil, nombre: miNombre };
      almacen.guardarPerfil(perfil);
      await almacen.actualizarMiembro(listaId, perfil);
    }
    if (color) lista = { ...lista, color };
    colorPrevisualizado = null;
    cerrarHoja();
    toast('Guardado', { icono: true });
  } catch (e) {
    console.error(e);
    toast('No se pudo guardar.');
  }
});

/* Las acciones delicadas se confirman tocando dos veces el mismo botón: sin diálogos del navegador. */
function confirmarDosVeces(boton, textoOriginal, alConfirmar, pregunta = '¿Seguro? Toca otra vez') {
  if (boton.dataset.confirmando) {
    delete boton.dataset.confirmando;
    boton.textContent = textoOriginal;
    alConfirmar();
    return;
  }
  boton.dataset.confirmando = '1';
  boton.textContent = pregunta;
  setTimeout(() => {
    if (boton.dataset.confirmando) { delete boton.dataset.confirmando; boton.textContent = textoOriginal; }
  }, 4000);
}

el.salirLista.addEventListener('click', () => confirmarDosVeces(el.salirLista, 'Salir de la lista', async () => {
  if (!listaId) return;
  const id = listaId;
  try {
    cerrarHoja();
    cerrarLista();
    await almacen.salir(id);
    ir(RUTA_INICIO);
    toast('Has salido de la lista', { icono: true });
  } catch (e) { console.error(e); toast('No se pudo salir.'); enrutar(); }
}));

el.borrarLista.addEventListener('click', () => confirmarDosVeces(el.borrarLista, 'Borrar la lista para todos', async () => {
  if (!listaId) return;
  const id = listaId;
  try {
    cerrarHoja();
    cerrarLista();
    await almacen.borrarLista(id);
    ir(RUTA_INICIO);
    toast('Lista borrada', { icono: true });
  } catch (e) { console.error(e); toast('No se pudo borrar.'); enrutar(); }
}));

/* ---------- Estado ---------- */

const TEXTO_ESTADO = { conectando: 'Conectando…', sincronizado: 'Al día', guardando: 'Guardando…', 'sin-conexion': 'Sin conexión', local: 'Modo local' };

/* El estado sale bajo el título del inicio y junto a los miembros de una lista abierta. */
function pintarEstado(estado) {
  document.querySelectorAll('.estado').forEach(e => {
    e.dataset.estado = estado;
    e.querySelector('.estado-texto').textContent = TEXTO_ESTADO[estado] || estado;
  });
}

/* ---------- Aviso (toast) ---------- */

let toastTemporizador = null;

function toast(texto, { icono = false, accion = null, alAccionar = null, duracion = 3200 } = {}) {
  clearTimeout(toastTemporizador);
  el.toast.innerHTML = '';
  if (icono) el.toast.insertAdjacentHTML('beforeend', '<svg class="icono" viewBox="0 0 24 24" aria-hidden="true"><path d="M19 7 10 16.5 5 12"/></svg>');
  const span = document.createElement('span');
  span.textContent = texto;
  el.toast.appendChild(span);
  if (accion) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'toast-accion';
    b.textContent = accion;
    b.addEventListener('click', () => { ocultarToast(); if (alAccionar) alAccionar(); });
    el.toast.appendChild(b);
    duracion = Math.max(duracion, 5000);
  }
  requestAnimationFrame(() => el.toast.classList.add('visible'));
  toastTemporizador = setTimeout(ocultarToast, duracion);
}

function ocultarToast() {
  el.toast.classList.remove('visible');
  toastTemporizador = setTimeout(() => { if (!el.toast.classList.contains('visible')) el.toast.innerHTML = ''; }, 250);
}

/* ---------- Teclado en iOS: las barras siguen a la ventana visual ---------- */

if (window.visualViewport) {
  const barras = document.querySelectorAll('.barra');
  const ajustar = () => {
    const vv = window.visualViewport;
    const teclado = Math.max(0, window.innerHeight - vv.height - vv.offsetTop);
    barras.forEach(b => { b.style.transform = teclado > 0 ? `translateY(-${teclado}px)` : ''; });
  };
  window.visualViewport.addEventListener('resize', ajustar);
  window.visualViewport.addEventListener('scroll', ajustar);
}

arrancar().catch(e => {
  console.error(e);
  mostrar('no-existe');
  $('#titulo-no-existe').textContent = 'Algo ha fallado';
  $('#titulo-no-existe').nextElementSibling.textContent = 'No se pudo cargar Cosas con. Recarga la página o inténtalo más tarde.';
});
