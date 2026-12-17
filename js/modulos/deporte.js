// Pantalla principal de Deporte: calendario mensual del entrenamiento (con el texto dentro de cada celda),
// vista de semana con el texto completo, edición del plan de un día y accesos a los bloques.
// Prototipo de las dos versiones decididas: «Mes» (texto abreviado) y «Semana» (zoom con texto completo).
import { t } from "../nucleo/i18n.js";
import { ajustes, parte } from "../nucleo/ajustes.js";
import { parametros } from "../nucleo/router.js";
import { rutinas, plan, asignar, clave, deClave, BLOQUES, hechos, fijarHechos, todasCargas, rutinaHecha } from "../nucleo/deporte.js";
import { h } from "../ui/campos.js";

const idioma = () => document.documentElement.lang;
const activos = () => BLOQUES.filter((b) => ajustes().deportes[b]);
const formato = (d, op) => new Intl.DateTimeFormat(idioma(), op).format(d);
const sumarDias = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const lunes = (d) => sumarDias(d, -((d.getDay() + 6) % 7));

// Estado del calendario mientras dura la sesión: vista y fecha de referencia.
let vista = "mes", ancla = new Date();

export function deporte(c) {
  pintar(c);
}

async function pintar(c) {
  const [todas, pl, hc, cs] = await Promise.all([rutinas(), plan(), hechos(), todasCargas()]);
  const por = new Map(todas.map((r) => [r.id, r]));
  c.replaceChildren(h(`<h1 class="titulo" hidden></h1>`));
  c.firstChild.textContent = t("nav.deporte");

  // HOY TE TOCA: lo planificado para hoy y un botón grande que lleva a la pantalla de anotar los datos.
  const hoyK = clave(new Date()), deHoy = (pl.get(hoyK) || []).map((id) => por.get(id)).filter(Boolean);
  const bloqueHoy = h(`<section class="d-hoy"><p class="rotulo"></p></section>`);
  bloqueHoy.firstChild.textContent = t("d.hoytocaesto");
  if (!deHoy.length) { const p = h(`<p class="sec"></p>`); p.textContent = t("d.hoynada"); bloqueHoy.append(p); }
  for (const r of deHoy) {
    const cab = h(`<p class="d-hr"></p>`); cab.textContent = r.nombre; cab.style.setProperty("--c", `var(--c-${r.bloque})`);
    const nombres = h(`<p class="sec d-hl"></p>`); nombres.textContent = r.ejercicios.map((e) => e.nombre).join(" · ");
    const bt = h(`<a class="btn-p d-meter"></a>`); bt.href = `#/deporte/hoy?r=${r.id}`; bt.textContent = t("d.meterdatos");
    const ya = h(`<button type="button" class="d-ya"></button>`), hecha = rutinaHecha(hoyK, r, hc, cs);
    ya.textContent = hecha ? t("d.hechohoy") : t("d.heido"); ya.setAttribute("aria-pressed", String(hecha));
    ya.onclick = async () => { const ids = hc.get(hoyK) || []; await fijarHechos(hoyK, hecha ? ids.filter((x) => x !== r.id) : [...new Set([...ids, r.id])]); pintar(c); };
    const fila = h(`<div class="d-acc"></div>`); fila.append(bt, ya);
    bloqueHoy.append(cab, nombres, fila);
  }

  // Controles: Mes / Semana y navegación.
  const barra = h(`<div class="d-barra"><div class="grupo"></div><div class="grupo"></div></div>`);
  for (const v of ["mes", "semana"]) {
    const b = h(`<button type="button" class="texto-boton"></button>`);
    b.textContent = t(`d.${v}`); b.setAttribute("aria-pressed", String(vista === v));
    b.onclick = () => { vista = v; pintar(c); };
    barra.children[0].append(b);
  }
  const mover = (n) => { ancla = vista === "mes" ? new Date(ancla.getFullYear(), ancla.getMonth() + n, 1) : sumarDias(ancla, 7 * n); pintar(c); };
  for (const [n, k] of [[-1, "d.anterior"], [1, "d.siguiente"]]) {
    const b = h(`<button type="button" class="texto-boton"></button>`);
    b.textContent = t(k); b.onclick = () => mover(n);
    barra.children[1].append(b);
  }
  const hoy = clave(new Date());
  const titulo = h(`<p class="d-mes"></p>`);
  titulo.textContent = vista === "mes"
    ? formato(ancla, { month: "long", year: "numeric" })
    : `${formato(lunes(ancla), { day: "numeric", month: "short" })} – ${formato(sumarDias(lunes(ancla), 6), { day: "numeric", month: "short" })}`;

  const rutinasDe = (f) => (pl.get(f) || []).map((id) => por.get(id)).filter(Boolean);
  const marca = (r) => { const s = h(`<span class="d-r"><i></i><b></b></span>`); s.style.setProperty("--c", `var(--c-${r.bloque})`); return s; };

  // Mes y semana usan la misma rejilla horizontal (lunes a domingo); en cada día solo el nombre de lo que toca.
  const celda = (f, n) => {
    const cel = h(`<a class="d-cel"><span class="d-n"></span></a>`);
    cel.href = `#/deporte/dia?f=${f}`; cel.firstChild.textContent = n;
    if (f === hoy) cel.dataset.hoy = "";
    for (const r of rutinasDe(f)) {
      const m = marca(r); m.querySelector("b").textContent = r.nombre; cel.append(m);
      if (f <= hoy) { const ok = rutinaHecha(f, r, hc, cs); if (ok) cel.dataset.hecho = ""; }
      if (!cel.style.getPropertyValue("--c")) cel.style.setProperty("--c", `var(--c-${r.bloque})`);
    }
    return cel;
  };
  const rejilla = h(`<div class="d-rejilla"></div>`);
  for (let i = 0; i < 7; i++) { const x = h(`<span class="d-cab"></span>`); x.textContent = t(`dia.c.${i}`); rejilla.append(x); }
  if (vista === "mes") {
    const primero = new Date(ancla.getFullYear(), ancla.getMonth(), 1), desfase = (primero.getDay() + 6) % 7;
    const dias = new Date(ancla.getFullYear(), ancla.getMonth() + 1, 0).getDate();
    for (let i = 0; i < Math.ceil((desfase + dias) / 7) * 7; i++) {
      const n = i - desfase + 1;
      if (n < 1 || n > dias) { rejilla.append(h(`<span class="d-vacia"></span>`)); continue; }
      rejilla.append(celda(clave(new Date(ancla.getFullYear(), ancla.getMonth(), n)), n));
    }
  } else {
    rejilla.classList.add("d-sem");
    for (let i = 0; i < 7; i++) { const d = sumarDias(lunes(ancla), i); rejilla.append(celda(clave(d), d.getDate())); }
  }
  const ley = h(`<p class="d-leyenda"><span data-e="hecho"></span></p>`); ley.children[0].textContent = t("d.leyhecho");
  if (parte("dep", "calendario")) c.append(barra, titulo, rejilla, ley);
  if (parte("dep", "hoy")) c.append(bloqueHoy);   // «Hoy te toca» justo debajo del calendario

  // Dos grupos distintos: los entrenamientos y, aparte, el cuerpo (peso, fotos y medidas).
  const enlace = (href, nombre, clase, color) => { const a = h(`<a class="d-btn"></a>`); a.href = href; a.className = `d-btn ${clase}`; if (color) a.style.setProperty("--color", color); a.append(Object.assign(document.createElement("span"), { textContent: nombre })); return a; };
  const g1 = h(`<section class="d-grupo"><p class="rotulo"></p><div class="d-btns"></div></section>`); g1.firstChild.textContent = t("d.entrenar");
  for (const b of activos()) g1.lastChild.append(enlace(`#/deporte/${b}`, t(`d.${b}`), "ent", `var(--c-${b})`));
  const g2 = h(`<section class="d-grupo"><p class="rotulo"></p><div class="d-btns"></div></section>`); g2.firstChild.textContent = t("d.grupocuerpo");
  const cu = { fotos: true, medidas: true, ...(ajustes().cuerpo || {}) }, conPeso = parte("dep", "peso");
  g2.lastChild.append(enlace(conPeso ? "#/deporte/peso" : "#/deporte/cuerpo", t("d.cuerpodesc"), "cuerpo"));
  if (activos().length) c.append(g1);
  if (conPeso || cu.fotos || cu.medidas) c.append(g2);
}

// Plan de un día: se marcan las rutinas que se hacen ese día.
export function diaDeporte(c) {
  const f = parametros().get("f"), d = deClave(f);
  c.append(h(`<a class="texto-boton d-volver" href="#/deporte"></a>`)); c.firstChild.textContent = t("d.volver");
  c.append(h(`<h1 class="titulo"></h1>`)); c.lastChild.textContent = formato(d, { weekday: "long", day: "numeric", month: "long" });
  (async () => {
    const [todas, pl] = await Promise.all([rutinas(), plan()]);
    let marcadas = pl.get(f) || [];
    if (!activos().length) { const p = h(`<p class="sec lectura"></p>`); p.textContent = t("d.sinbloques"); c.append(p); }
    for (const b of activos()) {
      const sec = h(`<section class="bloque"><p class="rotulo"></p><div class="d-elegir"></div></section>`);
      sec.firstChild.textContent = t(`d.${b}`);
      const delBloque = todas.filter((r) => r.bloque === b);
      if (!delBloque.length) {
        const a = h(`<a class="texto-boton"></a>`); a.href = `#/deporte/${b}`; a.textContent = t("d.crearrutina"); sec.lastChild.append(a);
      }
      for (const r of delBloque) {
        const bt = h(`<button type="button" class="d-opcion"></button>`);
        bt.textContent = r.nombre; bt.style.setProperty("--c", `var(--c-${b})`);
        bt.setAttribute("aria-pressed", String(marcadas.includes(r.id)));
        bt.onclick = async () => {
          marcadas = marcadas.includes(r.id) ? marcadas.filter((x) => x !== r.id) : [...marcadas, r.id];
          bt.setAttribute("aria-pressed", String(marcadas.includes(r.id)));
          await asignar(f, marcadas);
        };
        sec.lastChild.append(bt);
      }
      c.append(sec);
    }
    // ¿Lo hiciste? Solo para hoy y días pasados: una marca por rutina planificada.
    const [hc, cs] = [await hechos(), await todasCargas()];
    if (f <= clave(new Date()) && marcadas.length) {
      const sec = h(`<section class="bloque"><p class="rotulo"></p><div class="d-elegir"></div></section>`); sec.firstChild.textContent = t("d.hiciste");
      for (const r of todas.filter((x) => marcadas.includes(x.id))) {
        const bt = h(`<button type="button" class="d-opcion"></button>`); bt.style.setProperty("--c", `var(--c-${r.bloque})`);
        const est = () => rutinaHecha(f, r, hc, cs);
        const pinta = () => { bt.textContent = `${r.nombre} · ${t(est() ? "d.hechohoy" : "d.nohecho")}`; bt.setAttribute("aria-pressed", String(est())); };
        bt.onclick = async () => { const ids = hc.get(f) || []; const nuevo = est() ? ids.filter((x) => x !== r.id) : [...new Set([...ids, r.id])]; hc.set(f, nuevo); await fijarHechos(f, nuevo); pinta(); };
        pinta(); sec.lastChild.append(bt);
      }
      c.append(sec);
    }
  })();
}
