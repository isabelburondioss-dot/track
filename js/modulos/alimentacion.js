// Alimentación (fase 8): recetario, planificador semanal de comidas de mediodía y lista de la compra.
import { t } from "../nucleo/i18n.js";
import { parametros } from "../nucleo/router.js";
import { recetas, guardarReceta, borrarReceta, menu, fijarMenu, lunes, sumarDias, listaAuto, compra, marcas, guardarProducto, borrarProducto, marcarAuto, nuevoId, clave, deClave } from "../nucleo/alimentacion.js";
import { h, analizarNumero, confirmar } from "../ui/campos.js";
import { barras, linea } from "../ui/grafico.js";
import { ajustes, parte } from "../nucleo/ajustes.js";
import { buscarAlimento, kcalIngrediente, partesDeTexto } from "../datos/alimentos.js";
import { COMIDAS, guardarConsumo, borrarConsumo, consumos } from "../nucleo/alimentacion.js";

const lang = () => document.documentElement.lang || "es";
const fmtN = (n) => new Intl.NumberFormat(lang(), { maximumFractionDigits: 2 }).format(n);
const texto = (el, s) => { el.textContent = s; return el; };
const volver = (c, href = "#/alimentacion", rot = t("nav.alimentacion")) => c.append(texto(h(`<a class="texto-boton d-volver" href="${href}"></a>`), rot));
const titulo = (c, s) => c.append(texto(h(`<h1 class="titulo"></h1>`), s));
const principal = (b) => { b.style.color = "var(--tinta)"; b.style.borderBottomColor = "var(--tinta)"; return b; };
const cantidadTxt = (g) => [g.cantidad != null ? fmtN(g.cantidad) : "", g.unidad, g.nombre].filter(Boolean).join(" ");

// Barra de kcal: escala fija de 0 a 4000 (o más si te pasas de eso) con una marca en el objetivo diario.
// El tope se adapta al objetivo de cada persona (objetivo + un tercio, en saltos de 500) y crece si te pasas.
const TOPE_BARRA = 4000;
const topeBarra = (total, obj) => Math.ceil(Math.max(obj != null ? obj * 4 / 3 : TOPE_BARRA, total) / 500) * 500;
function barraKcal(total, obj, conEscala = false, simple = false) {
  if (simple && obj) {   // contador de la pantalla principal: llena hasta el objetivo y no se pasa
    const s = h(`<div class="a-barra"><div class="a-barra-b"><i></i></div></div>`);
    s.querySelector("i").style.width = `${Math.min(100, (total / obj) * 100)}%`;
    return s;
  }
  const max = topeBarra(total, obj);
  const b = h(`<div class="a-barra"><div class="a-barra-b"><i></i><b class="a-lim"></b></div></div>`);
  b.querySelector("i").style.width = `${Math.min(100, (total / max) * 100)}%`;
  const lim = b.querySelector(".a-lim");
  if (obj != null) lim.style.left = `${(obj / max) * 100}%`; else lim.hidden = true;
  if (conEscala) {
    const e = h(`<div class="a-barra-e"><span>0</span><span class="o"></span><span class="m"></span></div>`);
    texto(e.children[2], fmtN(max)); texto(e.children[1], obj != null ? fmtN(obj) : "");
    if (obj != null) e.children[1].style.left = `${(obj / max) * 100}%`; else e.children[1].hidden = true;
    b.append(e);
  }
  return b;
}

// ------------------------------------------------------------ inicio del módulo
export function alimentacion(c) {
  let off = () => {};
  const alimentacionRepintar = () => { off(); c.replaceChildren(); alimentacion(c); };
  (async () => {
  const hoy = new Date(), f = clave(hoy), a = ajustes(), obj = a.objetivos.kcal, mar = a.objetivos.margen || 0;
  const [rs, mn, comp, ms] = [await recetas(), await menu(), await compra(), await marcas()];
  const lun = lunes(hoy), auto = await listaAuto(lun);
  const ini = clave(sumarDias(hoy, -29)), es = await consumos(ini, f), por = new Map();   // 30 días por si hace falta; el gráfico usa la semana en curso
  for (const e of es) por.set(e.fecha, (por.get(e.fecha) || 0) + (e.kcal || 0));
  const total = por.get(f) || 0;
  // 1) cifra de hoy con su barra hacia el objetivo
  const cab = h(`<div class="a-resumen"><p class="a-total"></p></div>`);
  cab.firstChild.replaceChildren(document.createTextNode(fmtN(total)), texto(document.createElement("span"), obj == null ? " kcal" : ` / ${fmtN(obj)} kcal`));
  cab.append(barraKcal(total, obj, false, true));
  const conK = parte("alim", "kcal");
  if (conK) c.append(cab);
  // 2) la semana en curso (lunes a domingo) en línea
  const g = h(`<div class="d-grafico a-mini"></div>`); if (conK) c.append(g);
  const dtf = new Intl.DateTimeFormat(lang(), { day: "numeric", month: "short" });
  const puntos = Array.from({ length: 7 }, (_, i) => { const d = sumarDias(lun, i), k = clave(d); return { t: d.getTime(), valor: k <= f && por.has(k) ? por.get(k) : null }; });
  linea(g, { puntos, unidad: "kcal", color: "var(--c-alimentacion)", referencia: obj ?? undefined, techo: obj != null ? obj * 1.35 : undefined, alto: 230, formatoFecha: (tt) => new Intl.DateTimeFormat(lang(), { weekday: "short" }).format(tt) });
  // accesos con una línea de resumen cada uno
  const hoyMenu = (mn.get(f) || []).map((it) => rs.find((r) => r.id === it.receta)?.nombre).filter(Boolean)[0];
  const pend = auto.filter((x) => !ms.has(x.key)).length + comp.filter((x) => !x.comprado).length;
  // hoy: lo tomado y lo previsto en el menú
  const hoyEs = es.filter((e) => e.fecha === f), prev = (mn.get(f) || []).map((it) => rs.find((r) => r.id === it.receta)).filter(Boolean);
  {
    const bh = h(`<section class="a-hoy"></section>`); const lk = h(`<a class="btn-o a-hoy-b"></a>`); lk.href = "#/alimentacion/registro"; texto(lk, t("a.registro")); bh.append(lk);
    if (conK) c.append(bh);
  }
  // la semana entera del menú (y, de viernes a domingo, también la que viene: es cuando se hace la compra)
  const finde = [5, 6, 0].includes(hoy.getDay());
  const tira = (l, rotulo) => {
    const bs = h(`<section class="a-semana"><p class="rotulo"></p></section>`); texto(bs.firstChild, rotulo);
    const cal = h(`<div class="a-semcal"></div>`), dn = new Intl.DateTimeFormat(lang(), { weekday: "narrow" });
    for (let i = 0; i < 7; i++) {
      const d = sumarDias(l, i), k = clave(d), its = mn.get(k) || [];
      const prim = (mom) => its.filter((it) => (it.momento || "comida") === mom).map((it) => rs.find((r) => r.id === it.receta)?.nombre).filter(Boolean).map((n) => n.split(" ")[0]).join(" · ");
      const col = h(`<a class="a-sc"><span class="a-scd"></span><span class="a-scn"></span><span class="a-scm"></span><span class="a-scm"></span></a>`); col.href = `#/alimentacion/semana?s=${clave(l)}`;
      texto(col.children[0], dn.format(d)); texto(col.children[1], String(d.getDate()));
      texto(col.children[2], prim("comida")); texto(col.children[3], prim("cena"));
      col.children[2].dataset.m = "C"; col.children[3].dataset.m = "S";
      if (k === f) col.classList.add("hoy");
      cal.append(col);
    }
    bs.append(cal);
    const lg = h(`<p class="a-leyenda"><span></span><span></span></p>`); texto(lg.children[0], `${t("a.comida")}`); texto(lg.children[1], `${t("a.cena")}`); bs.append(lg);
    return bs;
  };
  // jerarquía: una acción principal (registrar) y cuatro accesos secundarios en rejilla
  const nav = h(`<nav class="a-hub"></nav>`);
  const reg = h(`<a class="btn-p"><span></span><span></span></a>`); reg.href = "#/alimentacion/registro"; reg.style.setProperty("--color", "var(--c-alimentacion)");
  texto(reg.children[0], t("a.registro")); texto(reg.children[1], "+");
  const rej = h(`<div class="a-acc"></div>`);
  for (const [r, k, pk] of [["seguimiento", "a.seguimiento", "kcal"], ["semana", "a.planificador", "planificador"], ["recetas", "a.recetario", "recetario"], ["compra", "a.compra", "compra"]]) {
    if (!parte("alim", pk)) continue;
    const x = h(`<a class="a-ac"></a>`); x.href = `#/alimentacion/${r}`; texto(x, t(k)); rej.append(x);
  }
  if (finde) {
    const prox = sumarDias(lun, 7), autoP = await listaAuto(prox), nP = autoP.filter((x) => !ms.has(x.key)).length + comp.filter((x) => !x.comprado).length;
    const cp = h(`<a class="btn-o"><span></span><span></span></a>`); cp.href = `#/alimentacion/compra?s=${clave(prox)}`; texto(cp.children[0], t("a.hacercompra")); texto(cp.children[1], nP ? String(nP) : "·");
    nav.append(cp);
  }
  nav.append(rej);
  c.append(nav);
  })();
  return () => off();
}

// ------------------------------------------------------------ recetario
export function pantallaRecetas(c) {
  const id = parametros().get("id");
  if (id) return void detalle(c, id);
  lista(c);
}

async function lista(c) {
  c.replaceChildren(); volver(c); titulo(c, t("a.recetario"));
  const rs = await recetas();
  if (!rs.length) c.append(texto(h(`<p class="sec lectura"></p>`), t("a.sinrecetas")));
  for (const r of rs) {
    const f = h(`<a class="a-receta"><span class="a-foto"></span><span class="d-rut"><span class="d-rn"></span><span class="sec d-re"></span></span></a>`);
    f.href = `#/alimentacion/recetas?id=${r.id}`;
    if (r.foto) { const i = document.createElement("img"); i.src = r.foto; i.alt = ""; f.firstChild.append(i); }
    texto(f.querySelector(".d-rn"), r.nombre);
    texto(f.querySelector(".d-re"), [r.raciones ? `${r.raciones} ${t(r.raciones === 1 ? "a.racion" : "a.raciones")}` : "", r.kcal ? `${fmtN(r.kcal)} kcal ${t("a.porracion")}` : ""].filter(Boolean).join(" · "));
    c.append(f);
  }
  const nueva = texto(h(`<button type="button" class="btn-o"></button>`), t("a.nuevareceta"));
  nueva.onclick = () => editor(c, { id: nuevoId("rc"), nombre: "", foto: null, raciones: 2, kcal: null, ingredientes: [{ cantidad: null, unidad: "", nombre: "" }], instrucciones: "" }, true);
  c.querySelector("h1")?.after(nueva);
}

async function detalle(c, id) {
  const r = (await recetas()).find((x) => x.id === id);
  c.replaceChildren(); volver(c, "#/alimentacion/recetas", t("a.recetario"));
  if (!r) { c.append(texto(h(`<p class="sec lectura"></p>`), t("a.noreceta"))); return; }
  titulo(c, r.nombre);
  if (r.foto) { const i = h(`<img class="a-fotogrande" alt="">`); i.src = r.foto; c.append(i); }
  c.append(texto(h(`<p class="sec"></p>`), [`${r.raciones} ${t(r.raciones === 1 ? "a.racion" : "a.raciones")}`, r.kcal ? (r.kcalExacta ? `${fmtN(r.kcal)} kcal ${t("a.porracion")}` : `~${fmtN(r.kcal)} kcal ${t("a.porracion")} (${t("a.estimado")})`) : ""].filter(Boolean).join(" · ")));
  c.append(texto(h(`<p class="rotulo"></p>`), t("a.ingredientes")));
  for (const g of r.ingredientes) c.append(texto(h(`<p class="a-ing"></p>`), cantidadTxt(g)));
  if (r.instrucciones) { c.append(texto(h(`<p class="rotulo"></p>`), t("a.instrucciones"))); c.append(texto(h(`<p class="lectura a-instr"></p>`), r.instrucciones)); }
  const ed = texto(h(`<button type="button" class="texto-boton"></button>`), t("a.editar")); ed.onclick = () => editor(c, structuredClone(r), false);
  c.append(ed);
}

// Foto opcional: se reduce a 640 px y se guarda en el propio dispositivo.
const reducir = (archivo) => new Promise((ok) => {
  const img = new Image(), url = URL.createObjectURL(archivo);
  img.onload = () => { const k = Math.min(1, 640 / Math.max(img.width, img.height)), cv = document.createElement("canvas"); cv.width = img.width * k; cv.height = img.height * k; cv.getContext("2d").drawImage(img, 0, 0, cv.width, cv.height); URL.revokeObjectURL(url); ok(cv.toDataURL("image/jpeg", 0.72)); };
  img.onerror = () => ok(null); img.src = url;
});

function editor(c, r, esNueva) {
  c.replaceChildren(); titulo(c, esNueva ? t("a.nuevareceta") : r.nombre);
  const caja = h(`<div class="f-editor a-edit"></div>`); c.append(caja);
  const dibujar = () => {
    caja.replaceChildren();
    const campo = (rot, valor, al, attrs = "") => { const x = h(`<div class="campo"><p class="rotulo"></p><input class="entrada" autocomplete="off" ${attrs}></div>`); texto(x.firstChild, rot); x.lastChild.value = valor ?? ""; x.lastChild.oninput = (e) => al(e.target.value); return x; };
    caja.append(campo(t("d.nombre"), r.nombre, (v) => { r.nombre = v; }));
    const dos = h(`<div class="a-dos"></div>`);
    dos.append(campo(t("a.raciones"), r.raciones, (v) => { r.raciones = analizarNumero(v) || 1; calc(); }, 'inputmode="decimal"'), campo(t("a.kcalracion"), r.kcal, (v) => { r.kcal = analizarNumero(v); r.kcalExacta = r.kcal != null; }, 'inputmode="decimal"'));
    caja.append(dos);
    // las kcal por ración se calculan solas con la tabla de alimentos, salvo que las escribas tú
    const kin = dos.children[1].lastChild, nota = h(`<p class="sec a-calc"></p>`); caja.append(nota);
    const calc = () => {
      let tot = 0, falta = [];
      for (const g of r.ingredientes) { if (!(g.nombre || "").trim()) continue; const k = kcalIngrediente(g); if (k == null) falta.push(g.nombre.trim()); else tot += k; }
      if (!r.kcalExacta && tot > 0) { r.kcal = Math.round(tot / (r.raciones || 1)); kin.value = r.kcal; }
      texto(nota, tot > 0 ? `${r.kcalExacta ? t("a.calcsuger") : t("a.calcauto")}: ${fmtN(Math.round(tot / (r.raciones || 1)))} kcal / ${t("a.racion")}${falta.length ? ` · ${t("a.sinreconocer")}: ${falta.join(", ")}` : ""}` : "");
    };
    kin.addEventListener("input", calc); calc();
    // foto
    const fo = h(`<div class="campo"><p class="rotulo"></p></div>`); texto(fo.firstChild, t("a.foto"));
    if (r.foto) { const i = h(`<img class="a-fotogrande" alt="">`); i.src = r.foto; fo.append(i); }
    const sel = h(`<input type="file" accept="image/*" hidden>`);
    const b = texto(h(`<button type="button" class="texto-boton"></button>`), t(r.foto ? "a.cambiarfoto" : "a.anadirfoto")); b.onclick = () => sel.click();
    sel.onchange = async () => { if (sel.files[0]) { r.foto = await reducir(sel.files[0]); dibujar(); } };
    fo.append(b, sel);
    if (r.foto) { const q = texto(h(`<button type="button" class="texto-boton"></button>`), t("a.quitarfoto")); q.onclick = () => { r.foto = null; dibujar(); }; fo.append(q); }
    caja.append(fo, texto(h(`<p class="rotulo"></p>`), t("a.ingredientes")));
    r.ingredientes.forEach((g, i) => {
      const f = h(`<div class="a-fila-ing"><input class="entrada" placeholder="" inputmode="decimal" autocomplete="off"><input class="entrada" autocomplete="off"><input class="entrada" autocomplete="off"><button type="button" class="texto-boton"></button></div>`);
      const [q, u, n, x] = f.children;
      q.placeholder = t("a.cant"); u.placeholder = t("a.unidad"); n.placeholder = t("a.ingrediente");
      q.value = g.cantidad ?? ""; u.value = g.unidad; n.value = g.nombre;
      q.oninput = (e) => { g.cantidad = analizarNumero(e.target.value); calc(); }; u.oninput = (e) => { g.unidad = e.target.value; calc(); }; n.oninput = (e) => { g.nombre = e.target.value; calc(); };
      texto(x, t("f.quitar")); x.onclick = () => { r.ingredientes.splice(i, 1); dibujar(); };
      caja.append(f);
    });
    const mas = texto(h(`<button type="button" class="texto-boton"></button>`), t("a.anadiring")); mas.onclick = () => { r.ingredientes.push({ cantidad: null, unidad: "", nombre: "" }); dibujar(); const f = caja.querySelectorAll(".a-fila-ing"); f[f.length - 1].children[2].focus(); };
    const ins = h(`<div class="campo"><p class="rotulo"></p><textarea class="entrada a-area" rows="5"></textarea></div>`); texto(ins.firstChild, t("a.instrucciones")); ins.lastChild.value = r.instrucciones; ins.lastChild.oninput = (e) => { r.instrucciones = e.target.value; };
    const fin = h(`<div class="grupo"></div>`);
    const gu = principal(texto(h(`<button type="button" class="texto-boton"></button>`), t("com.guardar")));
    gu.onclick = async () => {
      r.nombre = r.nombre.trim(); r.ingredientes = r.ingredientes.filter((g) => g.nombre.trim());
      if (!r.nombre) { caja.querySelector(".entrada").focus(); return; }
      await guardarReceta(r); location.hash = `#/alimentacion/recetas?id=${r.id}`; detalle(c, r.id);
    };
    const ca = texto(h(`<button type="button" class="texto-boton"></button>`), t("com.cancelar")); ca.onclick = () => (esNueva ? lista(c) : detalle(c, r.id));
    fin.append(gu, ca); caja.append(mas, ins, fin);
    if (!esNueva) { const bo = texto(h(`<button type="button" class="texto-boton"></button>`), t("a.borrarreceta")); confirmar(bo, t("a.borrarreceta.aviso"), async () => { await borrarReceta(r.id); location.hash = "#/alimentacion/recetas"; lista(c); }); caja.append(bo); }
  };
  dibujar();
}

// ------------------------------------------------------------ planificador semanal
let ancla = null;
export function pantallaSemana(c) {
  const q = parametros().get("s");
  ancla = q ? deClave(q) : ancla || lunes(new Date());
  pintarSemana(c);
}

let diaPlan = null;
async function pintarSemana(c) {
  c.replaceChildren(); volver(c); titulo(c, t("a.planificador"));
  const [rs, mn] = [await recetas(), await menu()], hoy = clave(new Date());
  const barra = h(`<div class="d-barra"><span class="sec"></span><span class="grupo"><button type="button" class="texto-boton"></button><button type="button" class="texto-boton"></button></span></div>`);
  const fin = sumarDias(ancla, 6), fd = new Intl.DateTimeFormat(lang(), { day: "numeric", month: "short" });
  texto(barra.firstChild, `${fd.format(ancla)} – ${fd.format(fin)}`);
  const [ant, sig] = barra.lastChild.children; texto(ant, t("d.anterior")); texto(sig, t("d.siguiente"));
  ant.onclick = () => { ancla = sumarDias(ancla, -7); pintarSemana(c); }; sig.onclick = () => { ancla = sumarDias(ancla, 7); pintarSemana(c); };
  c.append(barra);
  if (!rs.length) c.append(texto(h(`<p class="sec lectura"></p>`), t("a.sinrecetas")));
  // calendario de la semana: una columna por día; al tocar un día se edita debajo
  if (!diaPlan || deClave(diaPlan) < ancla || deClave(diaPlan) > fin) diaPlan = hoy >= clave(ancla) && hoy <= clave(fin) ? hoy : clave(ancla);
  const rejilla = h(`<div class="a-cal"></div>`);
  const dn = new Intl.DateTimeFormat(lang(), { weekday: "narrow" });
  for (let i = 0; i < 7; i++) {
    const d = sumarDias(ancla, i), k = clave(d), its = (mn.get(k) || []).map((it) => rs.find((x) => x.id === it.receta)).filter(Boolean);
    const cel = h(`<button type="button" class="a-celda"><span class="a-cd"></span><span class="a-cn"></span><span class="a-cr"></span></button>`);
    texto(cel.children[0], dn.format(d)); texto(cel.children[1], String(d.getDate()));
    const del = (mom) => (mn.get(k) || []).filter((it) => (it.momento || "comida") === mom).map((it) => rs.find((x) => x.id === it.receta)?.nombre).filter(Boolean).map((nm) => nm.split(" ")[0]).join(" ");
    cel.children[2].replaceChildren(...["comida", "cena"].map((mom) => { const i = texto(h(`<i></i>`), del(mom) || "–"); if (!del(mom)) i.classList.add("vacio"); return i; }));
    if (k === hoy) cel.classList.add("hoy"); if (k === diaPlan) cel.setAttribute("aria-current", "true");
    cel.onclick = () => { diaPlan = k; pintarSemana(c); };
    rejilla.append(cel);
  }
  c.append(rejilla);
  {
    const d = deClave(diaPlan), k = diaPlan, items = mn.get(k) || [];
    const dia = h(`<section class="a-dia"><p class="a-dnom"></p><div class="a-items"></div></section>`);
    texto(dia.firstChild, new Intl.DateTimeFormat(lang(), { weekday: "long", day: "numeric", month: "long" }).format(d));
    const cuerpo = dia.lastChild;
    const guardar = async (n) => { await fijarMenu(k, n); pintarSemana(c); };
    for (const mom of ["comida", "cena"]) {
      cuerpo.append(texto(h(`<p class="rotulo a-mom"></p>`), t(`a.${mom}`)));
      items.forEach((it, j) => {
        if ((it.momento || "comida") !== mom) return;
        const r = rs.find((x) => x.id === it.receta); if (!r) return;
        const f = h(`<div class="a-item"><a></a><span class="a-rac"><button type="button" class="texto-boton">−</button><span></span><button type="button" class="texto-boton">+</button></span><button type="button" class="texto-boton"></button></div>`);
        const a = f.firstChild; a.href = `#/alimentacion/recetas?id=${r.id}`; texto(a, r.nombre);
        const [m, v, p] = f.children[1].children; texto(v, `${fmtN(it.raciones)} ${t("a.rac")}`);
        m.onclick = () => { const n = structuredClone(items); n[j].raciones = Math.max(1, n[j].raciones - 1); guardar(n); };
        p.onclick = () => { const n = structuredClone(items); n[j].raciones += 1; guardar(n); };
        texto(f.lastChild, t("f.quitar")); f.lastChild.onclick = () => { const n = structuredClone(items); n.splice(j, 1); guardar(n); };
        cuerpo.append(f);
      });
      if (rs.length) {
        const sel = h(`<select class="a-selec"></select>`); sel.append(new Option(`+ ${t("a.anadirreceta")}`, ""));
        for (const r of rs) sel.append(new Option(r.nombre, r.id));
        sel.onchange = () => { if (!sel.value) return; const r = rs.find((x) => x.id === sel.value); guardar([...items, { receta: r.id, raciones: r.raciones || 1, momento: mom }]); };
        cuerpo.append(sel);
      }
    }
    c.append(dia);
  }
  const ir = texto(h(`<a class="texto-boton"></a>`), t("a.versucompra")); ir.href = `#/alimentacion/compra?s=${clave(ancla)}`; c.append(ir);
}

// ------------------------------------------------------------ lista de la compra
export function pantallaCompra(c) {
  const q = parametros().get("s"), lun = q ? deClave(q) : lunes(new Date());
  pintarCompra(c, lun);
}

async function pintarCompra(c, lun) {
  c.replaceChildren(); volver(c); titulo(c, t("a.compra"));
  const fd = new Intl.DateTimeFormat(lang(), { day: "numeric", month: "short" });
  c.append(texto(h(`<p class="sec"></p>`), `${fd.format(lun)} – ${fd.format(sumarDias(lun, 6))}`));
  const [auto, man, ms] = [await listaAuto(lun), await compra(), await marcas()];
  const fila = (txt, hecho, origen, alCambiar, alQuitar) => {
    const f = h(`<div class="a-compra"><button type="button" class="a-chk" role="checkbox"></button><span class="a-ctxt"></span><span class="sec a-orig"></span></div>`);
    const [b, s, o] = f.children; b.setAttribute("aria-checked", String(hecho)); b.setAttribute("aria-label", txt); texto(s, txt); texto(o, ""); s.onclick = () => alCambiar(!hecho);
    if (hecho) f.classList.add("hecho");
    b.onclick = () => alCambiar(!hecho);
    if (alQuitar) { const x = texto(h(`<button type="button" class="texto-boton"></button>`), t("f.quitar")); x.onclick = alQuitar; f.append(x); }
    return f;
  };
  if (!auto.length && !man.length) c.append(texto(h(`<p class="sec lectura"></p>`), t("a.compravacia")));
  const refrescar = () => pintarCompra(c, lun);
  const pend = [], hechos = [];
  for (const g of auto) (ms.has(g.key) ? hechos : pend).push(fila(cantidadTxt(g), ms.has(g.key), t("a.deplan"), async (on) => { await marcarAuto(g.key, on); refrescar(); }));
  for (const p of man) (p.comprado ? hechos : pend).push(fila(cantidadTxt(p), p.comprado, "", async (on) => { await guardarProducto({ ...p, comprado: on }); refrescar(); }, async () => { await borrarProducto(p.id); refrescar(); }));
  c.append(...pend);
  if (hechos.length) { c.append(texto(h(`<p class="rotulo"></p>`), t("a.comprados")), ...hechos); }
  // añadir a mano
  const f = h(`<form class="a-fila-ing a-nuevo"><input class="entrada" inputmode="decimal" autocomplete="off"><input class="entrada" autocomplete="off"><input class="entrada" autocomplete="off"><button type="submit" class="texto-boton"></button></form>`);
  const [q, u, n, b] = f.children; q.placeholder = t("a.cant"); u.placeholder = t("a.unidad"); n.placeholder = t("a.producto"); texto(b, t("a.anadir"));
  f.onsubmit = async (e) => { e.preventDefault(); if (!n.value.trim()) return; await guardarProducto({ id: nuevoId("pc"), nombre: n.value.trim(), unidad: u.value.trim(), cantidad: analizarNumero(q.value), comprado: false }); refrescar(); };
  c.append(f);
}

// ------------------------------------------------------------ registro calórico diario
let diaSel = null;
const kcalDe = (a, cantidad, enUnidad) => Math.round(a.kcal100 * (enUnidad ? cantidad * a.gUnidad : cantidad) / 100);
const comidaPorHora = () => { const hh = new Date().getHours(); return hh < 11 ? "desayuno" : hh < 16 ? "comida" : hh < 19 ? "merienda" : hh < 23 ? "cena" : "snack"; };

export function pantallaRegistro(c) {
  const q = parametros().get("f");
  diaSel = q || diaSel || clave(new Date());
  pintarRegistro(c);
}

async function pintarRegistro(c) {
  const f = diaSel, d = deClave(f), hoy = clave(new Date());
  c.replaceChildren(); volver(c); titulo(c, t("a.registro"));
  const cam = (n) => { diaSel = clave(sumarDias(deClave(f), n)); pintarRegistro(c); };
  const barra = h(`<div class="d-barra"><span class="sec"></span><span class="grupo"><button type="button" class="texto-boton"></button><button type="button" class="texto-boton"></button><button type="button" class="texto-boton"></button></span></div>`);
  texto(barra.firstChild, f === hoy ? t("a.hoy") : new Intl.DateTimeFormat(lang(), { weekday: "long", day: "numeric", month: "long" }).format(d));
  const [an, ho, si] = barra.lastChild.children; texto(an, t("d.anterior")); texto(ho, t("a.hoy")); texto(si, t("d.siguiente"));
  an.onclick = () => cam(-1); si.onclick = () => cam(1); ho.onclick = () => { diaSel = hoy; pintarRegistro(c); };
  c.append(barra);

  const [es, mn, rs] = [await consumos(f, f), await menu(), await recetas()], a = ajustes(), obj = a.objetivos.kcal, mar = a.objetivos.margen || 0;
  const total = es.reduce((s, e) => s + (e.kcal || 0), 0);
  const res = h(`<div class="a-resumen a-regres"><p class="sec a-resto"></p></div>`);
  res.prepend(barraKcal(total, obj, true));
  texto(res.lastChild, obj == null ? `${fmtN(total)} kcal` : obj - total >= 0 ? `${fmtN(total)} kcal · ${t("a.tequedan")} ${fmtN(obj - total)}` : `${fmtN(total)} kcal · ${t("a.tehaspasado")} ${fmtN(total - obj)}`);
  c.append(res);

  const panel = h(`<div class="a-panel" hidden></div>`);
  const refrescar = () => { const y = window.scrollY; pintarRegistro(c).then(() => window.scrollTo(0, y)); };
  c.append(panel);
  // lista por comida
  for (const cm of COMIDAS) {
    const del = es.filter((e) => e.comida === cm);
    const sub = del.reduce((s, e) => s + (e.kcal || 0), 0);
    const cab = h(`<div class="a-cm"><span class="a-cm-n"></span><span class="a-cm-k"></span><button type="button" class="a-cm-mas" aria-label="+"></button></div>`);
    texto(cab.children[0], t(`a.${cm}`)); texto(cab.children[1], del.length ? `${fmtN(sub)} kcal` : ""); texto(cab.children[2], "+");
    cab.children[2].onclick = () => hoja(cm, cab);
    c.append(cab);
    for (const e of del) {
      const fila = h(`<div class="a-cons"><button type="button" class="a-nom"></button><span class="a-k"></span></div>`);
      texto(fila.children[0], `${e.nombre}${e.cantidad ? ` · ${fmtN(e.cantidad)} ${e.unidad}` : ""}`); texto(fila.children[1], `${e.estimado === false ? "" : "~"}${fmtN(e.kcal)}`);
      fila.children[0].onclick = () => abrirPanel(e, fila);
      c.append(fila);
    }
  }
  if (!es.length) c.append(texto(h(`<p class="sec lectura"></p>`), t("a.sinregistros")));

  // hoja de añadir: se abre justo debajo de la comida pulsada, con tres formas de apuntar
  function hoja(cm, cab) {
    panel.hidden = true; const previa = document.querySelector(".a-hoja"), mismo = previa && previa.dataset.cm === cm;
    previa?.remove(); panel.hidden = true; if (mismo) return;
    const ho = h(`<div class="a-hoja"><div class="a-pest"></div><div class="a-hoja-c"></div></div>`); ho.dataset.cm = cm;
    cab.after(ho);
    const pest = ho.firstChild, cuerpo = ho.lastChild;
    const guardar = async (nombre, kcal, estimado, cantidad = null, unidad = "") => {
      await guardarConsumo({ id: nuevoId("cs"), fecha: f, comida: cm, nombre, cantidad, unidad, kcal: Math.round(kcal), estimado });
      refrescar();
    };
    const modos = {
      receta() {
        const ra = h(`<div class="campo"><p class="rotulo"></p><input class="entrada" inputmode="decimal" autocomplete="off" value="1"></div>`); texto(ra.firstChild, t("a.raciones"));
        cuerpo.append(ra);
        if (!rs.length) cuerpo.append(texto(h(`<p class="sec"></p>`), t("a.sinrecetas")));
        for (const r of rs) {
          const b = h(`<button type="button" class="a-sugitem"><span></span><span class="sec"></span></button>`); texto(b.children[0], r.nombre);
          texto(b.children[1], r.kcal ? `${r.kcalExacta ? "" : "~"}${fmtN(r.kcal)} kcal / ${t("a.racion")}` : t("a.sinkcal"));
          b.onclick = async () => {
            const n = analizarNumero(ra.lastChild.value) || 1;
            if (r.kcal) guardar(r.nombre, r.kcal * n, !r.kcalExacta, n, t(n === 1 ? "a.racion" : "a.raciones"));
          };
          cuerpo.append(b);
        }
      },
      plato() {
        const nom = h(`<div class="campo"><p class="rotulo"></p><input class="entrada" autocomplete="off"></div>`); texto(nom.firstChild, t("a.nombreplato"));
        const ing = h(`<div class="campo"><p class="rotulo"></p><textarea class="entrada a-ingtxt" rows="3" autocomplete="off"></textarea></div>`); texto(ing.firstChild, t("a.ingredientesplato")); ing.lastChild.placeholder = t("a.ejemploplato");
        const filas = h(`<div class="a-ingfilas"></div>`), tot = h(`<p class="a-ingtot"></p>`), over = {};
        const ok = principal(texto(h(`<button type="button" class="texto-boton"></button>`), t("a.anadir")));
        let partes = [];
        const suma = () => {
          const ks = partes.map((x) => over[x.n.toLowerCase()] ?? x.kcal), falta = ks.some((k) => k == null);
          texto(tot, `${fmtN(ks.reduce((q, k) => q + (k || 0), 0))} kcal${falta ? ` · ${t("a.faltakcal")}` : ""}`); ok.disabled = !partes.length || falta;
        };
        const leer = () => {
          partes = partesDeTexto(ing.lastChild.value); filas.replaceChildren();
          for (const x of partes) {
            const fl = h(`<div class="a-ingfila"><span></span><input class="d-hin" inputmode="decimal" autocomplete="off" aria-label="kcal"></div>`);
            texto(fl.firstChild, `${x.n}${x.a ? "" : " ?"}`); const ki = fl.lastChild; ki.value = over[x.n.toLowerCase()] ?? x.kcal ?? "";
            ki.oninput = () => { const v = analizarNumero(ki.value); if (v == null) delete over[x.n.toLowerCase()]; else over[x.n.toLowerCase()] = v; if (v == null && x.kcal == null) ki.value = ""; suma(); };
            filas.append(fl);
          }
          suma();
        };
        ing.lastChild.oninput = leer;
        ok.onclick = () => { if (ok.disabled) return; const k = partes.reduce((q, x) => q + (over[x.n.toLowerCase()] ?? x.kcal ?? 0), 0); guardar(nom.lastChild.value.trim() || partes.map((x) => x.raw).join(", "), k, true); };
        cuerpo.append(nom, ing, filas, tot, ok); suma(); ing.lastChild.focus();
      },
      directo() {
        const nom = h(`<div class="campo"><p class="rotulo"></p><input class="entrada" autocomplete="off"></div>`); texto(nom.firstChild, t("d.nombre"));
        const kc = h(`<div class="campo"><p class="rotulo"></p><input class="entrada" inputmode="decimal" autocomplete="off"></div>`); texto(kc.firstChild, "kcal");
        const ok = principal(texto(h(`<button type="button" class="texto-boton"></button>`), t("a.anadir")));
        ok.onclick = () => { const k = analizarNumero(kc.lastChild.value); if (k == null || !nom.lastChild.value.trim()) return; guardar(nom.lastChild.value.trim(), k, false); };
        cuerpo.append(nom, kc, ok); nom.lastChild.focus();
      },
    };
    const pintaModo = (m) => {
      cuerpo.replaceChildren(); localStorage.setItem("track.modoAnadir", m); [...pest.children].forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.m === m))); modos[m]();
    };
    for (const [m, k] of [["receta", "a.modoreceta"], ["plato", "a.modoplato"], ["directo", "a.modokcal"]]) {
      const b = texto(h(`<button type="button"></button>`), t(k)); b.dataset.m = m; b.onclick = () => pintaModo(m); pest.append(b);
    }
    pintaModo(localStorage.getItem("track.modoAnadir") || (rs.length ? "receta" : "plato"));
    ho.scrollIntoView({ block: "nearest" });
  }

  // panel de edición de un registro (y alta desde «lo he comido» sin kcal)
  function abrirPanel(e, ancla) {
    const edit = e && !e.nuevo ? e : null;
    document.querySelector(".a-hoja")?.remove();
    if (ancla) ancla.after(panel);   // el formulario se abre justo debajo de lo que has tocado
    panel.hidden = false; panel.replaceChildren();
    if (e) panel.scrollIntoView({ block: "nearest" });
    const st = { a: null, cant: edit?.cantidad ?? 1, enU: true, kcal: edit?.kcal ?? null, nombre: edit?.nombre ?? e?.nombre ?? "", comida: edit?.comida ?? e?.comida ?? comidaPorHora() };
    const buscar = h(`<input class="entrada" autocomplete="off">`); buscar.placeholder = t("a.buscar"); buscar.value = st.nombre;
    const sug = h(`<div class="a-sug"></div>`), det = h(`<div class="a-det"></div>`);
    panel.append(buscar, sug, det);
    const pintaDet = () => {
      det.replaceChildren();
      if (!st.nombre.trim()) return;
      const cant = h(`<input class="entrada" inputmode="decimal" autocomplete="off">`); cant.value = st.cant;
      const modo = h(`<span class="a-modo"></span>`);
      if (st.a) { const bu = texto(h(`<button type="button" class="texto-boton"></button>`), st.a.unidad), bg = texto(h(`<button type="button" class="texto-boton"></button>`), "g");
        bu.setAttribute("aria-current", String(st.enU)); bg.setAttribute("aria-current", String(!st.enU));
        bu.onclick = () => { if (!st.enU) { st.cant = Math.round((st.cant / st.a.gUnidad) * 10) / 10; st.enU = true; recalc(); pintaDet(); } };
        bg.onclick = () => { if (st.enU) { st.cant = Math.round(st.cant * st.a.gUnidad); st.enU = false; recalc(); pintaDet(); } };
        modo.append(bu, bg); }
      const k = h(`<input class="entrada" inputmode="decimal" autocomplete="off">`); k.value = st.kcal ?? "";
      cant.oninput = () => { st.cant = analizarNumero(cant.value) ?? 0; if (st.a) { st.kcal = kcalDe(st.a, st.cant, st.enU); k.value = st.kcal; } else if (edit?.cantidad > 0 && !st.manual) { st.kcal = Math.round((edit.kcal / edit.cantidad) * st.cant); k.value = st.kcal; } };
      k.oninput = () => { st.kcal = analizarNumero(k.value); st.manual = true; };
      const cm = h(`<select class="a-selec"></select>`); for (const x of COMIDAS) cm.append(new Option(t(`a.${x}`), x)); cm.value = st.comida; cm.onchange = () => { st.comida = cm.value; };
      const fila = h(`<div class="a-dos"><div class="campo"><p class="rotulo"></p></div><div class="campo"><p class="rotulo"></p></div></div>`);
      texto(fila.children[0].firstChild, st.a ? t("a.cantidad") : t("a.cantidadlibre")); fila.children[0].append(cant, modo); texto(fila.children[1].firstChild, `kcal (${t("a.estimado")})`); fila.children[1].append(k);
      const gu = principal(texto(h(`<button type="button" class="texto-boton"></button>`), edit ? t("com.guardar") : t("a.anadir")));
      gu.onclick = async () => {
        if (st.kcal == null || !st.nombre.trim()) return;
        await guardarConsumo({ id: edit?.id ?? nuevoId("cs"), fecha: f, comida: st.comida, nombre: st.nombre.trim(), cantidad: st.cant || null, unidad: st.a ? (st.enU ? st.a.unidad : "g") : (edit?.unidad ?? ""), kcal: Math.round(st.kcal), estimado: st.manual ? false : st.a ? true : (edit?.estimado ?? false), plan: edit?.plan ?? e?.plan });
        refrescar();
      };
      det.append(fila, cm, gu);
      if (edit) { const ca = texto(h(`<button type="button" class="texto-boton"></button>`), t("com.cancelar")); ca.onclick = refrescar; const qu = texto(h(`<button type="button" class="texto-boton"></button>`), t("f.quitar")); confirmar(qu, t("a.quitaraviso"), async () => { await borrarConsumo(edit.id); refrescar(); }); det.append(ca, qu); }
    };
    const recalc = () => { if (st.a) st.kcal = kcalDe(st.a, st.cant, st.enU); };
    buscar.oninput = () => {
      st.nombre = buscar.value; st.a = null; sug.replaceChildren();
      for (const a of buscarAlimento(buscar.value)) {
        const b = h(`<button type="button" class="a-sugitem"><span></span><span class="sec"></span></button>`); texto(b.children[0], a.nombre); texto(b.children[1], `${a.kcal100} kcal/100 g`);
        b.onclick = () => { st.a = a; st.nombre = a.nombre; st.enU = true; st.cant = 1; recalc(); buscar.value = a.nombre; sug.replaceChildren(); pintaDet(); };
        sug.append(b);
      }
      st.kcal = null;
      pintaDet();
    };
    if (e?.nombre) { pintaDet(); }
  }
}

// ------------------------------------------------------------ seguimiento
let periodoSeg = 30;
export function pantallaSeguimiento(c) { pintarSeguimiento(c); }
let limpiaSeg = () => {};
async function pintarSeguimiento(c) {
  limpiaSeg(); c.replaceChildren(); volver(c); titulo(c, t("a.seguimiento"));
  const a = ajustes(), obj = a.objetivos.kcal, mar = a.objetivos.margen || 0, hoy = new Date();
  const barra = h(`<div class="d-barra"></div>`);
  for (const n of [7, 30, 0]) { const b = texto(h(`<button type="button"></button>`), t(n === 0 ? "a.total" : `a.dias${n}`)); b.setAttribute("aria-current", String(periodoSeg === n)); b.onclick = () => { periodoSeg = n; pintarSeguimiento(c); }; barra.append(b); }
  c.append(barra);
  // periodoSeg 0 = total: desde el primer registro
  let N = periodoSeg;
  if (!N) { const todos = await consumos(null, clave(hoy)); const primero = todos.reduce((m, e) => (e.fecha < m ? e.fecha : m), clave(hoy)); N = Math.max(7, Math.round((new Date(clave(hoy)) - new Date(primero)) / 86400000) + 1); }
  const desde = clave(sumarDias(hoy, -(N - 1))), es = await consumos(desde, clave(hoy)), por = new Map();
  for (const e of es) por.set(e.fecha, (por.get(e.fecha) || 0) + (e.kcal || 0));
  const dias = Array.from({ length: N }, (_, i) => sumarDias(hoy, -(N - 1 - i)));
  const fdia = new Intl.DateTimeFormat(lang(), { weekday: "long", day: "numeric", month: "short" });
  const datos = dias.map((d, i) => ({ etiqueta: periodoSeg === 7 ? fdia.format(d).slice(0, 1).toUpperCase() : (i % Math.ceil(N / 6) === 0 ? String(d.getDate()) : ""), detalle: fdia.format(d), valor: por.has(clave(d)) ? por.get(clave(d)) : null }));
  const g = h(`<div class="d-grafico"></div>`); c.append(g);
  limpiaSeg = barras(g, { datos, unidad: "kcal", color: "var(--c-alimentacion)", objetivo: obj ?? undefined, margen: mar, alto: 190, vacio: t("a.sinregistro") });
  const reg = [...por.values()];
  if (!reg.length) { c.append(texto(h(`<p class="sec lectura"></p>`), t("a.sinregistros"))); }
  else {
    const media = reg.reduce((s, v) => s + v, 0) / reg.length;
    const filas = [[t("a.mediadia"), `${fmtN(Math.round(media))} kcal`], [t("a.diasregistrados"), `${reg.length} / ${N}`]];
    if (obj != null && mar > 0) filas.push([t("a.dentromargen"), `${reg.filter((v) => v <= obj + mar).length} / ${reg.length}`]);
    for (const [k, v] of filas) { const r = h(`<div class="a-dato"><span class="sec"></span><span></span></div>`); texto(r.firstChild, k); texto(r.lastChild, v); c.append(r); }
  }
  if (obj == null) { const l = texto(h(`<a class="texto-boton"></a>`), t("a.fijarobjetivo")); l.href = "#/ajustes"; c.append(l); }
}
