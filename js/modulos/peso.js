// Peso corporal: introducir, consultar, corregir y eliminar registros; gráfico de evolución. Tratamiento neutral: sin colores ni mensajes de «bien» o «mal».
import { t } from "../nucleo/i18n.js";
import { ajustes, parte } from "../nucleo/ajustes.js";
import { pesos, guardarPeso, borrarPeso, nuevoId, clave, deClave } from "../nucleo/deporte.js";
import { h, analizarNumero } from "../ui/campos.js";
import { linea, barras } from "../ui/grafico.js";
import { consumos } from "../nucleo/alimentacion.js";

const fmt = (f) => new Intl.DateTimeFormat(document.documentElement.lang || "es", { day: "numeric", month: "short", year: "2-digit" }).format(deClave(f));
const texto = (el, s) => { el.textContent = s; return el; };
// Pestañas comunes de Peso y de Fotos y medidas: dos pantallas hermanas dentro de «Cuerpo».
export function pestanasCuerpo(actual) {
  const cu = { fotos: true, medidas: true, ...(ajustes().cuerpo || {}) };
  const p = h(`<div class="d-pest"></div>`); p.style.setProperty("--color", "var(--tinta)");
  for (const [k, ruta, nombre] of [...(parte("dep", "peso") ? [["peso", "#/deporte/peso", t("d.pesocorporal")]] : []), ...(cu.fotos || cu.medidas ? [["cuerpo", "#/deporte/cuerpo", t("d.cuerpo")]] : [])]) {
    const a = h(`<a class="d-pestana"></a>`); a.href = ruta; a.textContent = nombre; a.setAttribute("aria-pressed", String(k === actual)); p.append(a);
  }
  return p;
}
const num = (n) => new Intl.NumberFormat(document.documentElement.lang || "es", { maximumFractionDigits: 1 }).format(n);

export function pantallaPeso(c) {
  let limpiar = () => {}, lista = [], periodo = "todo", editando = null;
  c.replaceChildren(h(`<a class="texto-boton d-volver" href="#/deporte"></a>`), h(`<h1 class="titulo"></h1>`));
  c.firstChild.textContent = t("d.volver"); c.children[1].textContent = t("d.grupocuerpo");
  c.append(pestanasCuerpo("peso"));
  const cuerpo = h(`<div class="d-ej"></div>`); c.append(cuerpo);

  const pintar = () => {
    limpiar(); limpiar = () => {};
    cuerpo.replaceChildren();
    const ult = lista[lista.length - 1], meta = ajustes().objetivos.peso;
    const resumen = h(`<p class="d-ultimo"></p>`);
    resumen.textContent = ult ? `${t("d.ultimo")}: ${num(ult.peso)} kg · ${fmt(ult.fecha)}` : t("d.sinpeso");
    cuerpo.append(resumen);
    if (meta) cuerpo.append(Object.assign(h(`<p class="sec"></p>`), { textContent: `${t("d.objetivo")}: ${num(meta)} kg` }));

    // formulario de alta o corrección
    const f = h(`<form class="d-form d-form-peso"><label>${t("d.peso")}<input name="peso" inputmode="decimal" autocomplete="off"></label><label>${t("d.fecha")}<input name="fecha" type="date"></label><button class="texto-boton" type="submit"></button></form>`);
    f.peso.value = editando ? editando.peso : (ult?.peso ?? ""); f.fecha.value = editando ? editando.fecha : clave(new Date());
    f.lastChild.textContent = t(editando ? "d.guardarcambio" : "d.guardarpeso");
    f.onsubmit = async (e) => {
      e.preventDefault();
      const peso = analizarNumero(f.peso.value);
      if (peso == null || peso <= 0 || !f.fecha.value) return;
      await guardarPeso({ id: editando?.id ?? nuevoId("p"), fecha: f.fecha.value, peso });
      editando = null; lista = await pesos(); pintar();
    };
    cuerpo.append(f);
    if (editando) { const x = h(`<button type="button" class="texto-boton"></button>`); x.textContent = t("d.cancelar"); x.onclick = () => { editando = null; pintar(); }; cuerpo.append(x); }

    if (lista.length) {
      const barra = h(`<div class="d-barra"></div>`);
      for (const k of ["mes", "todo"]) { const b = h(`<button type="button"></button>`); b.textContent = t(`d.p.${k}`); b.setAttribute("aria-current", String(periodo === k)); b.onclick = () => { periodo = k; pintar(); }; barra.append(b); }
      const g = h(`<div class="d-grafico"></div>`);
      cuerpo.append(Object.assign(h(`<p class="rotulo"></p>`), { textContent: t("d.evolucionpeso") }), barra, g);
      const desde = periodo === "mes" ? Date.now() - 90 * 864e5 : 0;
      const puntos = lista.map((r) => ({ t: deClave(r.fecha).getTime(), valor: r.peso })).filter((p) => p.t >= desde);
      if (puntos.length) {
        if (puntos.length === 1) puntos.push({ t: puntos[0].t + 864e5, valor: null });
        limpiar = linea(g, { puntos, unidad: "kg", referencia: meta ?? undefined, formatoFecha: (tt) => fmt(clave(new Date(tt))) });
      } else g.append(Object.assign(h(`<p class="sec"></p>`), { textContent: t("d.sindatos") }));

      if (ajustes().modulos.alimentacion && puntos.length) {
        const gk = h(`<div class="d-grafico"></div>`), ini = clave(new Date(puntos[0].t)), hoy = new Date();
        cuerpo.append(Object.assign(h(`<p class="rotulo"></p>`), { textContent: t("c.calorias") }), gk);
        consumos(ini, clave(hoy)).then((es) => {
          const por = new Map(); for (const e of es) por.set(e.fecha, (por.get(e.fecha) || 0) + (e.kcal || 0));
          const n = Math.min(120, Math.round((hoy - deClave(ini)) / 864e5) + 1), fd = new Intl.DateTimeFormat(document.documentElement.lang || "es", { weekday: "long", day: "numeric", month: "short" });
          const datos = Array.from({ length: n }, (_, i) => { const d = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate() - (n - 1 - i)); return { etiqueta: i % 7 === 0 ? String(d.getDate()) : "", detalle: fd.format(d), valor: por.has(clave(d)) ? por.get(clave(d)) : null }; });
          const o = barras(gk, { datos, unidad: "kcal", color: "var(--c-alimentacion)", objetivo: ajustes().objetivos.kcal ?? undefined, margen: ajustes().objetivos.margen || 0, alto: 150 });
          const prev = limpiar; limpiar = () => { prev(); o(); };
        });
      }
      cuerpo.append(Object.assign(h(`<p class="rotulo"></p>`), { textContent: t("d.historico") }));
      const ul = h(`<div class="d-hist"></div>`);
      for (const r of [...lista].reverse()) {
        const fila = h(`<div class="d-h d-h-peso"><span></span><span></span><button type="button" class="texto-boton"></button><button type="button" class="texto-boton"></button></div>`);
        fila.children[0].textContent = fmt(r.fecha); fila.children[1].textContent = `${num(r.peso)} kg`;
        fila.children[2].textContent = t("d.corregir"); fila.children[2].onclick = () => { editando = r; pintar(); window.scrollTo(0, 0); };
        fila.children[3].textContent = t("d.quitar"); fila.children[3].onclick = async () => { await borrarPeso(r.id); if (editando?.id === r.id) editando = null; lista = await pesos(); pintar(); };
        ul.append(fila);
      }
      cuerpo.append(ul);
    }
  };
  (async () => { lista = await pesos(); pintar(); })();
  return () => limpiar();
}
