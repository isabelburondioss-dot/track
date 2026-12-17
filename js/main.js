import { marcaSvg } from "./ui/marcas.js";
// Arranque de Track: datos → ajustes → tema → idioma → pantalla.
import { abrir, pedirPersistencia } from "./nucleo/almacen.js";
import { cargarAjustes, ajustes, guardarAjustes } from "./nucleo/ajustes.js";
import { aplicarTema, vigilarSistema } from "./nucleo/tema.js";
import { cargarIdioma, t } from "./nucleo/i18n.js";
import { registrar, iniciar, rutaActual } from "./nucleo/router.js";
import { laboratorio } from "./modulos/lab.js";
import { pantallaAjustes } from "./modulos/ajustes.js";
import { inicio } from "./modulos/inicio.js";
import { fumar } from "./modulos/fumar.js";
import { deporte, diaDeporte } from "./modulos/deporte.js";
import { pantallaRutinas } from "./modulos/rutinas.js";
import { pantallaHoy } from "./modulos/hoy.js";
import { pantallaEjercicio } from "./modulos/ejercicio.js";
import { pantallaPeso } from "./modulos/peso.js";
import { pantallaCuerpo } from "./modulos/cuerpo.js";
import { alimentacion, pantallaRecetas, pantallaSemana, pantallaCompra, pantallaRegistro, pantallaSeguimiento } from "./modulos/alimentacion.js";
import { flujo, respuestas, aAjustes } from "./modulos/onboarding.js";

const MODULOS = [
  { ruta: "/alimentacion", clave: "alimentacion", ajuste: "alimentacion", color: "--c-alimentacion" },
  { ruta: "/deporte", clave: "deporte", ajuste: "deporte", color: "--c-gimnasio" },
  { ruta: "/fumar", clave: "fumar", ajuste: "fumar", color: "--c-fumar" },
];

const nodo = (html) => Object.assign(document.createElement("div"), { innerHTML: html }).firstElementChild;

async function arrancar() {
  await abrir();
  const a = await cargarAjustes();
  aplicarTema(a);
  vigilarSistema(() => aplicarTema(ajustes()));
  await cargarIdioma(a.idioma);
  pedirPersistencia();

  const app = document.getElementById("app");

  // Primera vez: configuración inicial a pantalla completa, sin cabecera ni navegación.
  if (!a.onboardingHecho) {
    const caja = nodo(`<main class="vista"></main>`);
    app.append(caja);
    // Atajo para pruebas: salta todas las preguntas y entra con los valores por defecto (se cambian luego en Ajustes).
    const omitir = nodo(`<button type="button" class="texto-boton omitir"></button>`);
    omitir.textContent = t("onb.omitir");
    omitir.onclick = async () => {
      await guardarAjustes({ onboardingHecho: true, creado: new Date().toISOString() });
      location.hash = "#/";
      location.reload();
    };
    app.append(omitir);
    flujo(caja, {
      r: respuestas(a, true), textoFinal: "com.empezar",
      alTerminar: async (r) => {
        await guardarAjustes({ ...aAjustes(r, ajustes()), onboardingHecho: true, creado: new Date().toISOString() });
        location.hash = "#/";
        location.reload();
      },
    });
    return;
  }
  const vista = nodo(`<main class="vista"></main>`);
  const nav = nodo(`<nav class="nav"></nav>`);
  app.append(
    nodo(`<header class="cab"><a class="marca" href="#/">Track</a><a class="aj" href="#/ajustes">${t("cab.ajustes")}</a></header>`),
    vista, nav,
  );
  // Recordatorio de copia de seguridad (si la persona lo pidió).
  const umbral = { semanal: 7, mensual: 30 }[a.copia];
  const dias = Math.floor((Date.now() - new Date(a.ultimaCopia || a.creado)) / 86400000);
  if (umbral && dias >= umbral) {
    app.insertBefore(nodo(`<p class="aviso-copia">${t("copia.aviso", { n: dias })} <a href="#/ajustes">${t("copia.hacer")}</a></p>`), vista);
  }

  // Navegación: solo los módulos activos.
  const enlaces = [{ clave: "inicio", ruta: "/", rotulo: t("nav.inicio"), color: "--c-inicio" },
    ...MODULOS.filter((m) => a.modulos[m.ajuste]).map((m) => ({ clave: m.clave, ruta: m.ruta, rotulo: t(`nav.${m.clave}`), color: m.color }))];
  nav.append(...enlaces.map((e) => {
    const x = nodo(`<a href="#${e.ruta}" style="--color:var(${e.color})" aria-label="${e.rotulo}" title="${e.rotulo}">${marcaSvg(e.clave, 28)}</a>`);
    x.dataset.ruta = e.ruta;
    return x;
  }));
  document.addEventListener("ruta", () => {
    app.dataset.ruta = rutaActual();
    nav.querySelectorAll("a").forEach((x) => (x.dataset.ruta === "/" ? rutaActual() === "/" : rutaActual().startsWith(x.dataset.ruta)) ? x.setAttribute("aria-current", "page") : x.removeAttribute("aria-current"));
  });

  const vacio = (clave) => (c) => c.append(nodo(`<p class="lectura sec">${t(clave)}</p>`));
  registrar("/", inicio);
  MODULOS.filter((m) => m.ruta !== "/fumar" && m.ruta !== "/deporte" && m.ruta !== "/alimentacion").forEach((m) => registrar(m.ruta, vacio("vacio.modulo")));
  registrar("/fumar", fumar);
  registrar("/alimentacion", alimentacion);
  registrar("/alimentacion/recetas", pantallaRecetas);
  registrar("/alimentacion/semana", pantallaSemana);
  registrar("/alimentacion/compra", pantallaCompra);
  registrar("/alimentacion/registro", pantallaRegistro);
  registrar("/alimentacion/seguimiento", pantallaSeguimiento);
  registrar("/deporte", deporte);
  registrar("/deporte/dia", diaDeporte);
  registrar("/deporte/gimnasio", pantallaRutinas("gimnasio"));
  registrar("/deporte/hoy", pantallaHoy);
  registrar("/deporte/ejercicio", pantallaEjercicio);
  registrar("/deporte/peso", pantallaPeso);
  registrar("/deporte/cuerpo", pantallaCuerpo);
  registrar("/deporte/calistenia", pantallaRutinas("calistenia"));
  registrar("/ajustes", pantallaAjustes);
  registrar("/lab", laboratorio);

  iniciar(vista);

  if ("serviceWorker" in navigator) navigator.serviceWorker.register("./sw.js").catch(() => {});
}

arrancar();
