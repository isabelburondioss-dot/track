// Onboarding: una pregunta por pantalla, condicionales, con vuelta atrás.
// Las preguntas son DATOS (PASOS). El mismo motor sirve para Ajustes: allí se
// ejecuta solo con las preguntas que se quieren editar (parámetro «ids»).
import { t, cargarIdioma } from "../nucleo/i18n.js";
import { PREDETERMINADOS, ajustes } from "../nucleo/ajustes.js";
import { pedirPersistencia } from "../nucleo/almacen.js";
import { aplicarTema } from "../nucleo/tema.js";
import { h, campo, isoALocal } from "../ui/campos.js";

const DIAS = [0, 1, 2, 3, 4, 5, 6].map((v) => ({ v, r: `dia.${v}` }));
const tiene = (r, m) => r.modulos.includes(m);

export const PASOS = [
  { id: "nombre", sec: "general", tipo: "texto", clave: "nombre", cuando: () => true, valido: (r) => !!r.nombre },
  { id: "idioma", sec: "general", tipo: "eleccion", clave: "idioma", cuando: () => true, valido: (r) => !!r.idioma,
    opciones: [{ v: "es", r: "idioma.es" }, { v: "gl", r: "idioma.gl" }],
    alCambiar: async (v) => { await cargarIdioma(v); } },
  { id: "modulos", sec: "general", tipo: "multi", clave: "modulos", cuando: () => true, valido: (r) => r.modulos.length > 0, ayuda: true,
    opciones: [{ v: "alimentacion", r: "nav.alimentacion" }, { v: "deporte", r: "nav.deporte" }, { v: "fumar", r: "nav.fumar" }] },
  { id: "pAlim", sec: "alimentacion", tipo: "multi", clave: "pAlim", cuando: (r) => tiene(r, "alimentacion"), valido: (r) => r.pAlim.length > 0, ayuda: true,
    opciones: ["kcal", "planificador", "recetario", "compra"].map((v) => ({ v, r: `aj.p.alim.${v}` })) },
  { id: "kcal", sec: "alimentacion", tipo: "numero", clave: "kcal", unidad: "u.kcal", opcional: "onb.kcal.no", cuando: (r) => tiene(r, "alimentacion") && r.pAlim.includes("kcal"), valido: (r) => r.kcal == null || r.kcal > 0 },
  { id: "margen", sec: "alimentacion", tipo: "numero", clave: "margen", unidad: "u.kcal", opcional: "onb.margen.no", ayuda: true, cuando: (r) => tiene(r, "alimentacion") && r.pAlim.includes("kcal") && r.kcal != null, valido: (r) => r.margen == null || r.margen >= 0 },
  { id: "pDep", sec: "deporte", tipo: "multi", clave: "pDep", cuando: (r) => tiene(r, "deporte"), valido: () => true, ayuda: true,
    opciones: [["calendario", "aj.p.dep.calendario"], ["hoy", "aj.p.dep.hoy"], ["peso", "aj.p.dep.peso"], ["fotos", "aj.cuerpo.fotos"], ["medidas", "aj.cuerpo.medidas"]].map(([v, r]) => ({ v, r })) },
  { id: "deportes", sec: "deporte", tipo: "multi", clave: "deportes", cuando: (r) => tiene(r, "deporte"), valido: () => true, ayuda: true,
    opciones: [{ v: "gimnasio", r: "color.gimnasio" }, { v: "calistenia", r: "color.calistenia" }] },
  { id: "dias", sec: "deporte", tipo: "multi", clave: "dias", cuando: (r) => tiene(r, "deporte") && r.deportes.length > 0 && r.pDep.includes("calendario"), valido: () => true, opciones: DIAS },
  { id: "quierePeso", sec: "deporte", tipo: "eleccion", clave: "quierePeso", cuando: (r) => tiene(r, "deporte") && r.pDep.includes("peso"), valido: (r) => r.quierePeso !== null,
    opciones: [{ v: true, r: "com.si" }, { v: false, r: "com.no" }] },
  { id: "peso", sec: "deporte", tipo: "numero", clave: "peso", unidad: "u.kg", cuando: (r) => tiene(r, "deporte") && r.pDep.includes("peso") && r.quierePeso === true, valido: (r) => r.peso > 0 },
  { id: "pFum", sec: "fumar", tipo: "multi", clave: "pFum", cuando: (r) => tiene(r, "fumar"), valido: () => true, ayuda: true,
    opciones: ["helecho", "objetivo", "ahorro", "recuperacion"].map((v) => ({ v, r: `aj.p.fum.${v}` })) },
  { id: "ultimo", sec: "fumar", tipo: "fechahora", clave: "ultimo", cuando: (r) => tiene(r, "fumar"), ayuda: true,
    valido: (r) => !!r.ultimo && new Date(r.ultimo) <= new Date() },
  { id: "cigDia", sec: "fumar", tipo: "numero", clave: "cigDia", unidad: "u.cigdia", cuando: (r) => tiene(r, "fumar") && r.pFum.includes("ahorro"), valido: (r) => r.cigDia > 0 },
  { id: "cigPaq", sec: "fumar", tipo: "numero", clave: "cigPaq", unidad: "u.cigpaq", cuando: (r) => tiene(r, "fumar") && r.pFum.includes("ahorro"), valido: (r) => r.cigPaq > 0 },
  { id: "precio", sec: "fumar", tipo: "numero", clave: "precio", unidad: "u.eur", cuando: (r) => tiene(r, "fumar") && r.pFum.includes("ahorro"), valido: (r) => r.precio != null && r.precio >= 0 },
  { id: "objDias", sec: "fumar", tipo: "numero", clave: "objDias", unidad: "u.dias", atajos: [1, 7, 30, 90], opcional: "onb.objDias.no", cuando: (r) => tiene(r, "fumar") && r.pFum.includes("objetivo"), valido: (r) => r.objDias == null || r.objDias > 0 },
  { id: "tema", sec: "apariencia", tipo: "eleccion", clave: "tema", cuando: () => true, valido: () => true,
    opciones: [{ v: "claro", r: "tema.claro" }, { v: "oscuro", r: "tema.oscuro" }, { v: "sistema", r: "tema.sistema" }],
    alCambiar: (v, r) => aplicarTema({ ...ajustes(), tema: v, colores: r.colores }) },
  { id: "personalizar", sec: "apariencia", tipo: "eleccion", clave: "personalizar", cuando: () => true, valido: (r) => r.personalizar !== null,
    opciones: [{ v: true, r: "com.si" }, { v: false, r: "com.no" }] },
  { id: "colores", sec: "apariencia", tipo: "colores", clave: "colores", cuando: (r) => r.personalizar === true, valido: () => true, ayuda: true },
  { id: "datos", sec: "datos", tipo: "eleccion", clave: "copia", cuando: () => true, valido: () => true, ayuda: true,
    opciones: [{ v: "semanal", r: "copia.semanal" }, { v: "mensual", r: "copia.mensual" }, { v: "nunca", r: "copia.nunca" }],
    pie: async () => { const ok = await pedirPersistencia(); return t(ok ? "onb.datos.protegido" : "onb.datos.noprotegido"); } },
];

// ---------------------------------------------------------- respuestas ⇄ ajustes

// Respuestas iniciales (onboarding) o las actuales de la persona (edición en Ajustes).
export function respuestas(a, nuevo = false) {
  const claves = (o) => Object.keys(o).filter((k) => o[k]);
  return {
    nombre: a.nombre, idioma: a.idioma,
    modulos: nuevo ? [] : claves(a.modulos),
    pAlim: claves(a.partes.alim), pDep: [...claves(a.partes.dep), ...["fotos", "medidas"].filter((k) => a.cuerpo?.[k] !== false)], pFum: claves(a.partes.fum),
    kcal: a.objetivos.kcal, margen: a.objetivos.margen,
    deportes: nuevo ? [] : claves(a.deportes), dias: [...a.objetivos.dias],
    quierePeso: nuevo ? null : a.objetivos.peso != null, peso: a.objetivos.peso,
    ultimo: isoALocal(a.fumar.ultimo), cigDia: a.fumar.cigDia, cigPaq: a.fumar.cigPaq, precio: a.fumar.precio,
    objDias: a.fumar.objetivosDias[0] ?? null,
    tema: a.tema, colores: { ...a.colores },
    personalizar: nuevo ? null : JSON.stringify(a.colores) !== JSON.stringify(PREDETERMINADOS.colores),
    copia: a.copia,
  };
}

// Convierte las respuestas en ajustes. Lo que pertenece a un módulo apagado no se borra.
export function aAjustes(r, previo) {
  const act = (m) => tiene(r, m);
  return {
    nombre: r.nombre, idioma: r.idioma, tema: r.tema, copia: r.copia,
    modulos: { alimentacion: act("alimentacion"), deporte: act("deporte"), fumar: act("fumar") },
    deportes: { gimnasio: r.deportes.includes("gimnasio"), calistenia: r.deportes.includes("calistenia") },
    partes: {
      alim: act("alimentacion") ? Object.fromEntries(["kcal", "planificador", "recetario", "compra"].map((k) => [k, r.pAlim.includes(k)])) : previo.partes.alim,
      dep: act("deporte") ? Object.fromEntries(["calendario", "hoy", "peso"].map((k) => [k, r.pDep.includes(k)])) : previo.partes.dep,
      fum: act("fumar") ? Object.fromEntries(["helecho", "objetivo", "ahorro", "recuperacion"].map((k) => [k, r.pFum.includes(k)])) : previo.partes.fum,
    },
    cuerpo: act("deporte") ? { ...previo.cuerpo, fotos: r.pDep.includes("fotos"), medidas: r.pDep.includes("medidas") } : previo.cuerpo,
    objetivos: {
      kcal: act("alimentacion") ? r.kcal : previo.objetivos.kcal,
      margen: act("alimentacion") && r.kcal != null ? r.margen : previo.objetivos.margen,
      dias: act("deporte") ? [...r.dias].sort() : previo.objetivos.dias,
      peso: act("deporte") && r.pDep.includes("peso") ? (r.quierePeso ? r.peso : null) : previo.objetivos.peso,
    },
    fumar: act("fumar") ? {
      ...previo.fumar,
      ultimo: new Date(r.ultimo).toISOString(), cigDia: r.cigDia ?? previo.fumar.cigDia, cigPaq: r.cigPaq ?? previo.fumar.cigPaq, precio: r.precio ?? previo.fumar.precio,
      objetivosDias: !r.pFum.includes("objetivo") ? previo.fumar.objetivosDias : r.objDias != null ? [r.objDias, ...previo.fumar.objetivosDias.slice(1)] : previo.fumar.objetivosDias.slice(1),
    } : previo.fumar,
    colores: r.personalizar ? r.colores : { ...PREDETERMINADOS.colores },
  };
}

// ---------------------------------------------------------------- el motor

// ids: si se indica, solo esas preguntas (edición). textoFinal: clave del texto final («com.empezar» / «com.guardar»).
export function flujo(contenedor, { r, ids, textoFinal, alTerminar, alSalir }) {
  let i = 0;
  const activos = () => PASOS.filter((p) => (!ids || ids.includes(p.id)) && p.cuando(r));

  function pintar(dir = 1) {
    const lista = activos();
    const p = lista[i];
    const ultimo = i === lista.length - 1;
    const pantalla = h(`<section class="onb"><div class="progreso-onb"><i></i></div>
      <div class="onb-cuerpo"><p class="rotulo onb-sec"></p><h1 class="titulo"></h1><p class="lectura sec ayuda"></p><div class="respuesta"></div><p class="rotulo pie"></p></div>
      <div class="onb-acciones"><button type="button" class="texto-boton atras"></button><button type="button" class="texto-boton saltar"></button><button type="button" class="siguiente"></button></div></section>`);
    pantalla.style.setProperty("--dir", dir);
    pantalla.querySelector(".progreso-onb i").style.transform = `scaleX(${(i + 1) / lista.length})`;
    const misma = lista.filter((x) => x.sec === p.sec), nSec = { general: t("onb.s.general"), alimentacion: t("nav.alimentacion"), deporte: t("nav.deporte"), fumar: t("nav.fumar"), apariencia: t("aj.apariencia"), datos: t("aj.datos") }[p.sec];
    pantalla.querySelector(".onb-sec").textContent = `${nSec} · ${misma.indexOf(p) + 1} / ${misma.length}`;
    pantalla.querySelector("h1").textContent = t(`onb.${p.id}.t`);
    const ayuda = pantalla.querySelector(".ayuda");
    p.ayuda ? (ayuda.textContent = t(`onb.${p.id}.a`)) : ayuda.remove();

    const atras = pantalla.querySelector(".atras"), saltar = pantalla.querySelector(".saltar"), sig = pantalla.querySelector(".siguiente");
    atras.textContent = t("com.atras");
    sig.textContent = t(ultimo ? textoFinal : "com.continuar");
    const refrescar = () => { sig.disabled = !p.valido(r); };
    const avanzar = () => { if (!p.valido(r)) return; ultimo ? alTerminar(r) : (i++, pintar(1)); };

    pantalla.querySelector(".respuesta").append(campo(p, r, async (valor) => {
      r[p.clave] = valor;
      await p.alCambiar?.(valor, r);
      if (p.id === "idioma") pintar(0);     // se repinta en el idioma elegido
      else refrescar();
    }));
    if (p.opcional) {
      saltar.textContent = t(p.opcional);
      saltar.onclick = () => { r[p.clave] = null; if (p.id === "kcal") r.margen = null; ultimo ? alTerminar(r) : (i++, pintar(1)); };
    } else saltar.remove();
    if (p.pie) p.pie().then((s) => (pantalla.querySelector(".pie").textContent = s));
    atras.onclick = () => (i > 0 ? (i--, pintar(-1)) : alSalir?.());
    if (i === 0 && !alSalir) atras.style.display = "none";
    sig.onclick = avanzar;
    pantalla.addEventListener("keydown", (e) => { if (e.key === "Enter" && e.target.tagName === "INPUT") { e.preventDefault(); avanzar(); } });
    refrescar();
    contenedor.replaceChildren(pantalla);
    pantalla.querySelector("input[type=text]")?.focus({ preventScroll: true });
  }
  pintar();
}
