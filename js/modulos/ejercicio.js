// Un ejercicio (gimnasio: peso; calistenia y escalada: repeticiones y lastre opcional): registrar peso, series y repeticiones; último peso, histórico y evolución.
import { t } from "../nucleo/i18n.js";
import { parametros } from "../nucleo/router.js";
import { ejercicio, rutinas, plan, cargas, guardarCarga, borrarCarga, nuevoId, clave, deClave, resumenCarga } from "../nucleo/deporte.js";
import { h, analizarNumero, confirmar } from "../ui/campos.js";
import { linea } from "../ui/grafico.js";

const fmt = (f) => new Intl.DateTimeFormat(document.documentElement.lang || "es", { day: "numeric", month: "short", year: "2-digit" }).format(deClave(f));

export function pantallaEjercicio(c) {
  const id = parametros().get("id");
  let limpiar = () => {};
  (async () => {
    const ej = await ejercicio(id);
    c.replaceChildren(h(`<a class="texto-boton d-volver" href="#/deporte/${ej?.bloque || "gimnasio"}"></a>`));
    c.firstChild.textContent = ej ? t(`d.${ej.bloque}`) : t("d.volver");
    if (!ej) { c.append(Object.assign(h(`<p class="sec lectura"></p>`), { textContent: t("d.noejercicio") })); return; }
    c.append(Object.assign(h(`<p class="sec"></p>`), { textContent: ej.rutina }), Object.assign(h(`<h1 class="titulo"></h1>`), { textContent: ej.nombre }));
    const cuerpo = h(`<div class="d-ej"></div>`); c.append(cuerpo);
    let periodo = "todo", lista = await cargas(id);
    const rut = (await rutinas()).find((r) => r.ejercicios.some((x) => x.id === id)), pl = await plan();
    const cal = ej.bloque !== "gimnasio";   // calistenia y escalada: lo importante son las repeticiones; el peso es un lastre opcional
    const texto = (x) => resumenCarga(x, cal);

    const pintar = () => {
      cuerpo.replaceChildren();
      const ult = lista[lista.length - 1];
      const resumen = h(`<p class="d-ultimo"></p>`);
      resumen.textContent = ult ? `${t("d.ultimo")}: ${texto(ult)} · ${fmt(ult.fecha)}` : t("d.sincargas");
      cuerpo.append(resumen);

      // formulario: precargado con la última carga para ahorrar teclear
      const f = h(`<form class="d-form" onfocusin="event.target.select && event.target.type !== 'date' && event.target.select()"><label>${t(cal ? "d.lastre" : "d.peso")}<input name="peso" inputmode="decimal" autocomplete="off"></label><label>${t("d.series")}<input name="series" inputmode="numeric" autocomplete="off"></label><label>${t("d.reps")}<input name="reps" inputmode="numeric" autocomplete="off"></label><label>${t("d.fecha")}<input name="fecha" type="date"></label><button class="texto-boton" type="submit"></button></form>`);
      f.peso.value = ult?.peso ?? ""; f.series.value = ult?.series ?? ""; f.reps.value = ult?.reps ?? ""; f.fecha.value = clave(new Date()); f.fecha.max = clave(new Date());
      f.lastChild.textContent = t("d.guardarcarga");
      f.onsubmit = async (e) => {
        e.preventDefault();
        const peso = analizarNumero(f.peso.value) ?? (cal ? 0 : null), series = analizarNumero(f.series.value), reps = analizarNumero(f.reps.value);
        if (peso == null || peso < 0 || peso > 600 || !series || !reps || !f.fecha.value || f.fecha.value > clave(new Date())) return;
        await guardarCarga({ id: nuevoId("c"), ejercicio: id, fecha: f.fecha.value, peso, series, reps });
        lista = await cargas(id); pintar();
      };
      // el peso de hoy se anota en «Hoy te toca» (pantalla de Deporte); este formulario es solo para apuntar otro día
      const otro = Object.assign(h(`<button type="button" class="texto-boton"></button>`), { textContent: t("d.otrodia") });
      f.hidden = true; otro.onclick = () => { f.hidden = !f.hidden; };
      cuerpo.append(otro, f);

      if (lista.length) {
        const barra = h(`<div class="d-barra"></div>`);
        for (const [k, dias] of [["mes", 90], ["todo", 0]]) {
          const b = h(`<button type="button"></button>`); b.textContent = t(`d.p.${k}`); b.setAttribute("aria-current", String(periodo === k));
          b.onclick = () => { periodo = k; pintar(); }; barra.append(b);
        }
        const g = h(`<div class="d-grafico"></div>`);
        cuerpo.append(Object.assign(h(`<p class="rotulo"></p>`), { textContent: t(cal ? "d.evrep" : "d.evolucion") }), barra, g);
        const desde = periodo === "mes" ? Date.now() - 90 * 864e5 : 0;
        // un punto por día: el peso máximo de ese día
        const porDia = new Map();
        for (const x of lista) porDia.set(x.fecha, Math.max(porDia.get(x.fecha) ?? 0, cal ? x.reps : x.peso));
        const puntos = [...porDia].map(([fe, v]) => ({ t: deClave(fe).getTime(), valor: v })).filter((p) => p.t >= desde);
        if (puntos.length) {
          if (puntos.length === 1) puntos.push({ ...puntos[0], t: puntos[0].t + 864e5, valor: null });
          limpiar(); limpiar = linea(g, { puntos, unidad: cal ? "rep" : "kg", color: `var(--c-${ej.bloque})`, formatoFecha: (tt) => fmt(clave(new Date(tt))) });
        } else g.append(Object.assign(h(`<p class="sec"></p>`), { textContent: t("d.sindatos") }));
        // calistenia con lastre: segunda gráfica con los kg añadidos
        if (cal && lista.some((x) => x.peso > 0)) {
          const g2 = h(`<div class="d-grafico"></div>`);
          cuerpo.append(Object.assign(h(`<p class="rotulo"></p>`), { textContent: t("d.evlastre") }), g2);
          const pd = new Map(); for (const x of lista) pd.set(x.fecha, Math.max(pd.get(x.fecha) ?? 0, x.peso || 0));
          const p2 = [...pd].map(([fe, v]) => ({ t: deClave(fe).getTime(), valor: v })).filter((p) => p.t >= desde);
          if (p2.length > 1) { const lim2 = limpiar; limpiar = () => { lim2(); l2(); }; var l2 = linea(g2, { puntos: p2, unidad: "kg", color: `var(--c-${ej.bloque})`, formatoFecha: (tt) => fmt(clave(new Date(tt))) }); }
        }

        cuerpo.append(Object.assign(h(`<p class="rotulo"></p>`), { textContent: t("d.historico") }));
        const ul = h(`<div class="d-hist"></div>`);
        // días planificados que ya pasaron y no tienen dato: salen vacíos, para ver qué te saltaste
        const hoyK = clave(new Date()), primera = lista[0]?.fecha || hoyK;
        const vacios = [...pl].filter(([f, ids]) => f >= primera && f <= hoyK && rut && ids.includes(rut.id) && !lista.some((x) => x.fecha === f)).map(([f]) => ({ fecha: f, vacio: true, id: `v-${f}` }));
        for (const x of [...lista, ...vacios].sort((a, b) => b.fecha.localeCompare(a.fecha))) {
          const fila = h(`<div class="d-h"><span></span><span></span><button type="button" class="texto-boton"></button></div>`);
          fila.children[0].textContent = fmt(x.fecha);
          if (x.vacio) { fila.children[1].textContent = "–"; fila.classList.add("vacio"); fila.lastChild.textContent = t("d.rellenar"); fila.lastChild.onclick = () => { f.hidden = false; f.fecha.value = x.fecha; f.peso.focus(); f.scrollIntoView({ block: "center" }); }; ul.append(fila); continue; }
          fila.children[1].textContent = texto(x);
          fila.lastChild.textContent = t("d.quitar");
          confirmar(fila.lastChild, t("a.quitaraviso"), async () => { await borrarCarga(x.id); lista = await cargas(id); pintar(); });
          ul.append(fila);
        }
        cuerpo.append(ul);
      }
    };
    pintar();
  })();
  return () => limpiar();
}
