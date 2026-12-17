// Router: cambia de pantalla según la parte de la dirección tras «#», sin recargar.
// registrar("/lab", (contenedor) => { ...pinta...; return () => limpieza })

const rutas = new Map();
let limpieza = null;
let contenedor = null;

export const registrar = (ruta, fn) => rutas.set(ruta, fn);
export const rutaActual = () => location.hash.slice(1).split("?")[0] || "/";
// Parámetros de la dirección: #/deporte/dia?f=2026-12-18  →  parametros().get("f")
export const parametros = () => new URLSearchParams(location.hash.split("?")[1] || "");

export function pintar() {
  limpieza?.();
  limpieza = null;
  const fn = rutas.get(rutaActual()) || rutas.get("/");
  contenedor.replaceChildren();
  limpieza = fn(contenedor) || null;
  scrollTo({ top: 0, left: 0, behavior: "instant" });
  document.dispatchEvent(new CustomEvent("ruta"));
}

export function iniciar(elemento) {
  contenedor = elemento;
  addEventListener("hashchange", pintar);
  pintar();
}
