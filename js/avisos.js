/* cosas.info · Las notificaciones de este dispositivo, desde Cosas con y Cosas de
   Quien avisa es la función de avisos de la app (netlify/functions/avisos.mjs, en el repositorio de la app): cuando
   alguien añade una cosa a una lista, avisa a los dispositivos que la demás gente de la lista ha dado de alta. Un
   dispositivo se da de alta con la sesión de estas páginas, y el aviso lo enseña el service worker de la app (sw.js),
   así que solo se puede en el dominio de la app, que también sirve estas páginas (en cosas.info no hay service
   worker). Es lo mismo que «Activar notificaciones» en los ajustes de la app (app/app.js) y se apunta en el mismo
   sitio, cosas:avisos ({ uid, endpoint, en }): activarlas aquí es activarlas allí. */

import { APP_URL } from './util.js?v=2';

const API = new URL('api/avisos/', APP_URL).href;
const CLAVE = 'cosas:avisos';
const CLAVE_AHORA_NO = 'cosascon:avisos-ahora-no';
const ESPERA = 15000;

export const puedeAvisar = location.origin === new URL(APP_URL).origin && window.isSecureContext
  && 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;

function leerAlta() {
  try {
    const guardada = JSON.parse(localStorage.getItem(CLAVE));
    return guardada && typeof guardada.endpoint === 'string' ? guardada : null;
  } catch (e) { return null; }
}

function guardarAlta(valor) {
  try { localStorage.setItem(CLAVE, JSON.stringify(valor)); } catch (e) { /* Sin almacenamiento: la app volverá a darlo de alta. */ }
}

/** 'activos', 'apagados', 'bloqueados' (sin permiso) o 'imposible' (aquí no se puede). Lo mismo que dice la app. */
export function estado() {
  if (!puedeAvisar) return 'imposible';
  if (Notification.permission === 'denied') return 'bloqueados';
  return Notification.permission === 'granted' && leerAlta() ? 'activos' : 'apagados';
}

/** «Ahora no»: la nota de la lista no vuelve a salir en este dispositivo (quedan los ajustes de la app). */
export function dejarParaLuego() {
  try { localStorage.setItem(CLAVE_AHORA_NO, String(Date.now())); } catch (e) { /* Se volverá a ver. */ }
}

export function dejadoParaLuego() {
  try { return localStorage.getItem(CLAVE_AHORA_NO) !== null; } catch (e) { return false; }
}

/** «promesa», o un error si tarda más de ESPERA (un service worker que no llega a estar listo, por ejemplo). */
function conTiempo(promesa) {
  let temporizador = 0;
  const tarde = new Promise((_, rechazar) => { temporizador = setTimeout(() => rechazar(new Error('Tiempo agotado')), ESPERA); });
  return Promise.race([promesa, tarde]).finally(() => clearTimeout(temporizador));
}

function bytesDeBase64(texto) {
  const base64 = texto.replace(/-/g, '+').replace(/_/g, '/');
  const binario = atob(base64 + '='.repeat((4 - (base64.length % 4)) % 4));
  return Uint8Array.from(binario, letra => letra.charCodeAt(0));
}

/** La clave pública de la función, con la que se suscribe el dispositivo. */
async function clavePublica() {
  const r = await conTiempo(fetch(`${API}clave`));
  if (!r.ok) throw new Error(`Clave de avisos: ${r.status}`);
  return bytesDeBase64((await r.json()).clave);
}

/** ¿Esa suscripción se hizo con esta clave? (Si la función cambiara de claves, habría que suscribirse otra vez.) */
function mismaClave(suscripcion, clave) {
  const suya = suscripcion.options && suscripcion.options.applicationServerKey;
  if (!suya) return true; // El navegador no lo dice: se da por buena.
  const bytes = new Uint8Array(suya);
  return bytes.length === clave.length && bytes.every((v, i) => v === clave[i]);
}

/**
 * El service worker de la app. Si quien llega por un enlace aún no ha abierto la app en este dominio, no lo hay: se
 * registra el mismo que registra ella (./sw.js desde su raíz), que no toca estas páginas (las deja ir a la red).
 */
async function registroDeLaApp() {
  if (!(await navigator.serviceWorker.getRegistration('/'))) await navigator.serviceWorker.register('/sw.js');
  return conTiempo(navigator.serviceWorker.ready);
}

async function darDeAlta(sesion, suscripcion) {
  const r = await conTiempo(fetch(`${API}alta`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${await sesion.token()}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ suscripcion: suscripcion.toJSON() })
  }));
  if (!r.ok) throw new Error(`Avisos (alta): ${r.status}`);
  guardarAlta({ uid: sesion.uid, endpoint: suscripcion.endpoint, en: Date.now() });
}

/**
 * Activa las notificaciones en este dispositivo para esa sesión ({ uid, token() }): true si quedan activadas, false si
 * no se ha dado permiso; lanza si el permiso está pero no se ha podido terminar (sin conexión, por ejemplo). Hay que
 * llamarla en el mismo toque, sin esperar nada antes: iPhone y iPad solo preguntan el permiso mientras dura.
 */
export async function activar(sesion) {
  const permiso = await Notification.requestPermission();
  if (permiso !== 'granted') return false;
  const [registro, clave] = await Promise.all([registroDeLaApp(), clavePublica()]);
  let suscripcion = await registro.pushManager.getSubscription();
  if (suscripcion && !mismaClave(suscripcion, clave)) {
    await suscripcion.unsubscribe();
    suscripcion = null;
  }
  if (!suscripcion) suscripcion = await registro.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: clave });
  await darDeAlta(sesion, suscripcion);
  return true;
}

let siguiendo = null;

/**
 * Con las notificaciones activadas, el dispositivo avisa a la sesión de estas páginas: si ahora es otra (se ha
 * entrado con Google o se ha cerrado la sesión), se da de alta con ella. Si no, los avisos de las listas de la sesión
 * de ahora no llegarían a este dispositivo, y sí los de la de antes. En silencio: si no se puede, ya lo hará la app.
 */
export function seguir(sesion) {
  if (siguiendo || !sesion || estado() !== 'activos' || leerAlta().uid === sesion.uid) return siguiendo || Promise.resolve();
  siguiendo = (async () => {
    const registro = await navigator.serviceWorker.getRegistration('/');
    const suscripcion = registro && await registro.pushManager.getSubscription();
    if (suscripcion) await darDeAlta(sesion, suscripcion);
  })().catch(e => console.warn('Avisos con la sesión nueva', e)).finally(() => { siguiendo = null; });
  return siguiendo;
}

/** Al ver una lista, sus avisos ya no hacen falta: se quitan (el service worker los junta con la etiqueta lista-ID). */
export async function quitarDeLista(id) {
  if (!puedeAvisar || Notification.permission !== 'granted') return;
  try {
    const registro = await navigator.serviceWorker.getRegistration('/');
    if (!registro || typeof registro.getNotifications !== 'function') return;
    (await registro.getNotifications({ tag: `lista-${id}` })).forEach(aviso => aviso.close());
  } catch (e) { /* Se quedan: no pasa nada. */ }
}
