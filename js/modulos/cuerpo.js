// Evolución corporal (dentro de Deporte): fotos y medidas en cm, junto al peso. Cada parte se puede desactivar en Ajustes.
// Tono neutral: sin colores ni juicios por subir o bajar.
import { pestanasCuerpo } from "./peso.js";
import { t } from "../nucleo/i18n.js";
import { ajustes, guardarAjustes } from "../nucleo/ajustes.js";
import { cuerpo, guardarCuerpo, borrarCuerpo, pesos, nuevoId, clave, deClave } from "../nucleo/deporte.js";
import { h, analizarNumero, confirmar } from "../ui/campos.js";
import { linea } from "../ui/grafico.js";

const lang = () => document.documentElement.lang || "es";
const fmt = (f) => new Intl.DateTimeFormat(lang(), { day: "numeric", month: "short", year: "2-digit" }).format(deClave(f));
const num = (n) => new Intl.NumberFormat(lang(), { maximumFractionDigits: 1 }).format(n);
const texto = (el, s) => { el.textContent = s; return el; };
const ZONAS = ["cintura", "cadera", "culo", "muslo", "brazo", "pecho"];

// Foto reducida a 900 px (se guarda en el propio dispositivo).
const reducir = (archivo) => new Promise((ok) => {
  const img = new Image(), url = URL.createObjectURL(archivo);
  img.onload = () => { const k = Math.min(1, 900 / Math.max(img.width, img.height)), cv = document.createElement("canvas"); cv.width = img.width * k; cv.height = img.height * k; cv.getContext("2d").drawImage(img, 0, 0, cv.width, cv.height); URL.revokeObjectURL(url); ok(cv.toDataURL("image/jpeg", 0.8)); };
  img.onerror = () => ok(null); img.src = url;
});

export function pantallaCuerpo(c) {
  let limpiar = () => {}, zonaSel = null;
  const cu = { fotos: true, medidas: true, ...(ajustes().cuerpo || {}) };
  const pintar = async () => {
    limpiar(); limpiar = () => {};
    c.replaceChildren(texto(h(`<a class="texto-boton d-volver" href="#/deporte"></a>`), t("d.volver")), texto(h(`<h1 class="titulo"></h1>`), t("d.grupocuerpo")), pestanasCuerpo("cuerpo"));
    if (!cu.fotos && !cu.medidas) { c.append(texto(h(`<p class="sec lectura"></p>`), t("c.desactivado"))); return; }
    const [fotos, medidas, pe] = [await cuerpo("foto"), await cuerpo("medida"), await pesos()];
    if (cu.fotos) seccionFotos(c, fotos, pe, pintar);
    if (cu.medidas) limpiar = seccionMedidas(c, medidas, zonaSel, (z) => { zonaSel = z; pintar(); }, pintar) || (() => {});
  };
  pintar();
  return () => limpiar();
}

const pesoCercano = (pe, f) => { const antes = pe.filter((p) => p.fecha <= f); return (antes.length ? antes[antes.length - 1] : pe[0]) || null; };

function seccionFotos(c, fotos, pe, refrescar) {
  c.append(texto(h(`<p class="rotulo c-rot"></p>`), t("d.fotos")));
  const sel = h(`<input type="file" accept="image/*" hidden>`), add = texto(h(`<button type="button" class="texto-boton"></button>`), t("c.anadirfoto"));
  add.onclick = () => sel.click();
  sel.onchange = async () => { const f = sel.files[0]; if (!f) return; const d = await reducir(f); if (d) { await guardarCuerpo({ id: nuevoId("ft"), fecha: clave(new Date()), tipo: "foto", foto: d }); refrescar(); } };
  c.append(add, sel, texto(h(`<p class="sec a-nota"></p>`), t("c.privado")));
  if (!fotos.length) { c.append(texto(h(`<p class="sec lectura"></p>`), t("c.sinfotos"))); return; }
  const miniatura = (r, i) => {
    const b = h(`<button type="button" class="c-mini"><img alt=""><span class="sec"></span></button>`);
    b.querySelector("img").src = r.foto; texto(b.querySelector("span"), fmt(r.fecha)); b.onclick = () => ver(i); return b;
  };
  const rejilla = h(`<div class="c-rejilla"></div>`); fotos.forEach((r, i) => rejilla.append(miniatura(r, i))); c.append(rejilla);
  if (fotos.length > 1) { const cmp = texto(h(`<button type="button" class="texto-boton"></button>`), t("c.comparar")); cmp.onclick = () => comparar(); c.append(cmp); }

  const caja = h(`<div class="c-visor"></div>`);
  const ficha = (r) => { const p = pesoCercano(pe, r.fecha); return `${fmt(r.fecha)}${p ? ` · ${num(p.peso)} kg` : ""}`; };
  const cerrar = () => caja.remove();
  function ver(i) {
    const r = fotos[i]; caja.replaceChildren();
    const im = h(`<img alt="">`); im.src = r.foto;
    const pie = h(`<div class="c-pie"><span></span><span class="grupo"><button type="button" class="texto-boton"></button><button type="button" class="texto-boton"></button></span></div>`);
    texto(pie.firstChild, ficha(r)); const [bo, ce] = pie.lastChild.children; texto(bo, t("f.quitar")); texto(ce, t("c.cerrar"));
    confirmar(bo, t("c.quitarfoto.aviso"), async () => { await borrarCuerpo(r.id); refrescar(); }); ce.onclick = cerrar;
    caja.append(im, pie); document.body.append(caja);
  }
  function comparar() {
    caja.replaceChildren(); const a = fotos[0], z = fotos[fotos.length - 1];
    const dos = h(`<div class="c-dos"></div>`);
    for (const [r, rot] of [[a, t("c.primera")], [z, t("c.ultima")]]) { const f = h(`<figure><img alt=""><figcaption class="sec"></figcaption></figure>`); f.querySelector("img").src = r.foto; texto(f.querySelector("figcaption"), `${rot} · ${ficha(r)}`); dos.append(f); }
    const ce = texto(h(`<button type="button" class="texto-boton"></button>`), t("c.cerrar")); ce.onclick = cerrar;
    caja.append(dos, h(`<div class="c-pie"></div>`)); caja.lastChild.append(ce); document.body.append(caja);
  }
}

function seccionMedidas(c, medidas, zonaSel, elegir, refrescar) {
  c.append(texto(h(`<p class="rotulo c-rot"></p>`), t("d.medidas")));
  const cu = { fotos: true, medidas: true, ocultas: [], ...(ajustes().cuerpo || {}) };
  const nombreZona = (z) => (ZONAS.includes(z) ? t(`c.${z}`) : z);
  // solo las medidas que siguen interesando; no se añaden otras nuevas, solo se quitan las que ya no
  const zonas = [...new Set([...ZONAS, ...medidas.map((m) => m.zona)])].filter((z) => !cu.ocultas.includes(z));
  if (!zonas.length) { c.append(texto(h(`<p class="sec lectura"></p>`), t("c.sinzonas"))); return; }
  // alta
  const f = h(`<form class="d-form c-form"><label></label><label></label><label></label><button class="texto-boton" type="submit"></button></form>`);
  const sz = h(`<select class="a-selec"></select>`); for (const z of zonas) sz.append(new Option(nombreZona(z), z));
  if (zonaSel && zonas.includes(zonaSel)) sz.value = zonaSel;
  const cm = h(`<input class="entrada" inputmode="decimal" autocomplete="off">`), fe = h(`<input class="entrada" type="date">`); fe.value = clave(new Date());
  const [l1, l2, l3, bt] = f.children; texto(l1, t("c.zona")); l1.append(sz); texto(l2, t("c.cm")); l2.append(cm); texto(l3, t("d.fecha")); l3.append(fe); texto(bt, t("c.guardarmedida"));
  f.onsubmit = async (e) => {
    e.preventDefault(); const v = analizarNumero(cm.value), zona = sz.value;
    if (v == null || v <= 0 || v > 400 || !zona || !fe.value) { cm.setAttribute("aria-invalid", "true"); cm.focus(); return; }
    zonaSel = zona; await guardarCuerpo({ id: nuevoId("md"), fecha: fe.value, tipo: "medida", zona, cm: v }); elegir(zona);
  };
  c.append(f);
  // una fila por medida: última cifra y cambio desde la primera; la elegida enseña su gráfico
  const con = zonas.filter((z) => medidas.some((m) => m.zona === z)), sel = zonas.includes(zonaSel) ? zonaSel : (con[0] || zonas[0]);
  for (const z of zonas) {
    const l = medidas.filter((m) => m.zona === z), u = l[l.length - 1], d = u ? u.cm - l[0].cm : 0;
    const fila = h(`<button type="button" class="c-zona"><span></span><span class="sec"></span><span></span></button>`);
    texto(fila.children[0], nombreZona(z)); texto(fila.children[1], !u ? t("c.sinmedida") : l.length > 1 ? `${d > 0 ? "+" : ""}${num(d)} cm ${t("c.cambio")}` : fmt(u.fecha)); texto(fila.children[2], u ? `${num(u.cm)} cm` : "");
    if (z === sel) fila.classList.add("sel"); fila.onclick = () => elegir(z); c.append(fila);
  }
  const lista = medidas.filter((m) => m.zona === sel);
  let off = () => {};
  if (lista.length) {
    const g = h(`<div class="d-grafico"></div>`); c.append(g);
    const pts = lista.map((m) => ({ t: deClave(m.fecha).getTime(), valor: m.cm }));
    if (pts.length > 1) off = linea(g, { puntos: pts, unidad: "cm", formatoFecha: (tt) => fmt(clave(new Date(tt))) });
    const ul = h(`<div class="d-hist"></div>`);
    for (const m of [...lista].reverse()) {
      const r = h(`<div class="d-h"><span></span><span></span><button type="button" class="texto-boton"></button></div>`);
      texto(r.children[0], fmt(m.fecha)); texto(r.children[1], `${num(m.cm)} cm`); texto(r.lastChild, t("d.quitar")); confirmar(r.lastChild, t("a.quitaraviso"), async () => { await borrarCuerpo(m.id); refrescar(); });
      ul.append(r);
    }
    c.append(ul);
  }
  // quitar la medida entera (y sus datos) si ya no interesa
  const q = texto(h(`<button type="button" class="texto-boton c-quitarzona"></button>`), `${t("c.quitarmedida")} «${nombreZona(sel)}»`);
  confirmar(q, t("c.quitarmedida.aviso"), async () => { for (const m of lista) await borrarCuerpo(m.id); await guardarAjustes({ cuerpo: { ...cu, ocultas: [...cu.ocultas, sel] } }); elegir(null); });
  c.append(q);
  return off;
}
