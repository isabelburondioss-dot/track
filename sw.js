// Service worker: guarda la app en el móvil para que abra sin conexión.
// Al cambiar archivos, sube VERSION para que los móviles descarguen lo nuevo.
const VERSION = "track-v50";
const ARCHIVOS = [
  "./", "./index.html", "./manifest.webmanifest",
  "./css/tokens.css", "./css/base.css",
  "./js/main.js", "./js/nucleo/almacen.js", "./js/nucleo/ajustes.js", "./js/nucleo/tema.js",
  "./js/nucleo/i18n.js", "./js/nucleo/router.js", "./js/ui/grafico.js", "./js/modulos/lab.js", "./js/modulos/ajustes.js", "./js/modulos/onboarding.js", "./js/ui/campos.js", "./js/ui/marcas.js", "./js/modulos/inicio.js", "./js/modulos/fumar.js", "./js/modulos/deporte.js", "./js/modulos/rutinas.js", "./js/modulos/hoy.js", "./js/modulos/ejercicio.js", "./js/modulos/peso.js", "./js/modulos/cuerpo.js", "./js/modulos/alimentacion.js", "./js/nucleo/alimentacion.js", "./js/nucleo/demo.js", "./js/datos/alimentos.js", "./js/datos/alimentos-extra.js", "./js/datos/alimentos-bedca.js", "./js/datos/alimentos-usda.js", "./js/nucleo/deporte.js", "./js/nube/azar.js", "./js/nube/bloque.js", "./js/nube/helecho.js", "./lib/three.module.min.js", "./lib/OrbitControls.js",
  "./i18n/es.json", "./i18n/gl.json", "./icon/icon-180.png", "./icon/icon-192.png", "./icon/icon-512.png",
];

self.addEventListener("install", (e) => { e.waitUntil(caches.open(VERSION).then((c) => c.addAll(ARCHIVOS)).then(() => self.skipWaiting())); });
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
// Red primero (siempre lo último si hay conexión); caché si no la hay.
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  e.respondWith(fetch(e.request, { cache: "no-cache" }).then((r) => { const copia = r.clone(); caches.open(VERSION).then((c) => c.put(e.request, copia)); return r; }).catch(() => caches.match(e.request)));
});
