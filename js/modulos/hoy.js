// «Meter los datos de hoy»: una sola pantalla para anotar el entrenamiento de una rutina.
// Cada ejercicio tiene una fila por serie (repeticiones × kilos); se añaden o quitan series con un botón.
// Gimnasio: kilos de cada serie. Calistenia y escalada: lastre opcional. Los huecos se rellenan con lo de la última vez.
import { t } from "../nucleo/i18n.js";
import { parametros } from "../nucleo/router.js";
import { rutinas, cargas, guardarCarga, clave, resumenCarga, hechos, fijarHechos } from "../nucleo/deporte.js";
import { h, analizarNumero } from "../ui/campos.js";

const datos = (x) => { const n = x.series || 1; return { kg: x.sets || Array(n).fill(x.peso || 0), rp: x.repsSets || Array(n).fill(x.reps) }; };

export function pantallaHoy(c) {
  const rid = parametros().get("r"), hoy = clave(new Date());
  c.append(Object.assign(h(`<a class="texto-boton d-volver" href="#/deporte"></a>`), { textContent: t("d.volver") }));
  (async () => {
    const r = (await rutinas()).find((x) => x.id === rid);
    if (!r) { c.append(Object.assign(h(`<p class="sec lectura"></p>`), { textContent: t("d.noejercicio") })); return; }
    const cal = r.bloque !== "gimnasio";
    c.append(Object.assign(h(`<p class="sec"></p>`), { textContent: t("d.hoy") }), Object.assign(h(`<h1 class="titulo"></h1>`), { textContent: r.nombre }));
    const lista = h(`<div class="h-lista"></div>`); c.append(lista);
    const filas = [];
    for (const e of r.ejercicios) {
      const hist = await cargas(e.id), hoyC = hist.find((x) => x.fecha === hoy), prev = hist.filter((x) => x.fecha < hoy).at(-1);
      const antes = prev ? datos(prev) : { kg: [], rp: [] }, ya = hoyC ? datos(hoyC) : null;
      const bloque = h(`<section class="h-ej"><p class="h-n"></p><p class="sec h-u"></p><div class="h-cab"><span></span><span></span><span></span><span></span></div><div class="h-filas"></div><div class="h-acc"></div></section>`);
      bloque.children[0].textContent = e.nombre;
      bloque.children[1].textContent = prev ? `${t("d.ultimo")}: ${resumenCarga(prev, cal)}` : "";
      const cab = bloque.children[2].children; cab[1].textContent = t("d.repsc"); cab[3].textContent = t(cal ? "d.lastrec" : "d.kgc");
      const cuerpo = bloque.children[3], acc = bloque.lastChild, rows = [];
      const nuevaFila = () => {
        const i = rows.length, p = rows[i - 1];
        const fl = h(`<div class="h-fila"><span class="h-i"></span><input class="d-set" inputmode="decimal" autocomplete="off"><span class="h-x">×</span><input class="d-set" inputmode="decimal" autocomplete="off"></div>`);
        fl.children[0].textContent = String(i + 1);
        const [rp, kg] = [fl.children[1], fl.children[3]];
        rp.setAttribute("aria-label", `${t("d.serie")} ${i + 1} · ${t("d.repsc")}`); kg.setAttribute("aria-label", `${t("d.serie")} ${i + 1} · ${t(cal ? "d.lastrec" : "d.kgc")}`);
        rp.placeholder = String(antes.rp[i] ?? antes.rp.at(-1) ?? (p ? p.rp.value || p.rp.placeholder : ""));
        kg.placeholder = String(antes.kg[i] ?? antes.kg.at(-1) ?? (p ? p.kg.value || p.kg.placeholder : (cal ? "0" : "")));
        if (ya) { rp.value = ya.rp[i] ?? ""; kg.value = ya.kg[i] ?? ""; }
        for (const x of [rp, kg]) { x.onfocus = () => x.select(); x.oninput = () => x.removeAttribute("aria-invalid"); }
        rows.push({ rp, kg, fl }); cuerpo.append(fl);
      };
      const n0 = ya ? ya.rp.length : prev ? antes.rp.length : (e.series || 3);
      for (let i = 0; i < n0; i++) nuevaFila();
      const mas = Object.assign(h(`<button type="button" class="texto-boton"></button>`), { textContent: t("d.addserie") });
      const menos = Object.assign(h(`<button type="button" class="texto-boton"></button>`), { textContent: t("d.quitarserie") });
      mas.onclick = () => { nuevaFila(); rows.at(-1).rp.focus(); };
      menos.onclick = () => { if (rows.length > 1) rows.pop().fl.remove(); };
      acc.append(mas, menos);
      if (prev && !ya) {
        const igual = Object.assign(h(`<button type="button" class="texto-boton"></button>`), { textContent: t("d.igual") });
        igual.onclick = () => { for (const x of rows) { x.rp.value = x.rp.placeholder; x.kg.value = x.kg.placeholder; } };
        acc.append(igual);
      }
      filas.push({ e, rows }); lista.append(bloque);
    }
    const ok = Object.assign(h(`<button type="button" class="btn-p h-guardar"></button>`), { textContent: t("d.guardardatos") });
    ok.onclick = async () => {
      const salida = []; let malo = null;
      for (const f of filas) {
        if (!f.rows.some((x) => x.rp.value !== "" || x.kg.value !== "")) continue;   // ejercicio sin tocar: no se apunta
        const rp = [], kg = [];
        for (const x of f.rows) {
          x.rp.removeAttribute("aria-invalid"); x.kg.removeAttribute("aria-invalid");
          const rv = analizarNumero(x.rp.value === "" ? x.rp.placeholder : x.rp.value), kv = x.kg.value === "" ? (analizarNumero(x.kg.placeholder) ?? 0) : analizarNumero(x.kg.value);
          if (x.rp.value === "" && x.kg.value === "" && rv == null) continue;   // fila extra sin usar
          const okR = rv != null && rv > 0 && rv <= 500, okK = kv != null && kv >= 0 && kv <= 600;
          if (!okR) { x.rp.setAttribute("aria-invalid", "true"); malo ??= x.rp; }
          if (!okK) { x.kg.setAttribute("aria-invalid", "true"); malo ??= x.kg; }
          if (okR && okK) { rp.push(rv); kg.push(kv); }
        }
        if (rp.length) salida.push({ id: `c-${f.e.id}-${hoy}`, ejercicio: f.e.id, fecha: hoy, peso: Math.max(...kg), sets: kg, repsSets: rp, series: rp.length, reps: Math.max(...rp) });
      }
      if (malo) { malo.focus(); return; }
      for (const x of salida) await guardarCarga(x);
      if (salida.length) { const hc = await hechos(); await fijarHechos(hoy, [...new Set([...(hc.get(hoy) || []), r.id])]); }
      location.hash = "#/deporte";
    };
    c.append(ok);
  })();
}
