// Rutinas de un bloque (gimnasio o calistenia y escalada): crear, editar y eliminar,
// con la lista de ejercicios de cada una. Los ejercicios guardan un id propio (las cargas del gimnasio lo usarán).
import { t } from "../nucleo/i18n.js";
import { rutinas, clave, guardarRutina, borrarRutina, nuevoId, cargas, resumenCarga, deClave } from "../nucleo/deporte.js";
import { h, confirmar } from "../ui/campos.js";
import { linea } from "../ui/grafico.js";

let limpias = [];
const soltar = () => { limpias.forEach((f) => f()); limpias = []; };
export const pantallaRutinas = (bloque) => (c) => { pintar(c, bloque); return soltar; };

const seleccion = {};
async function pintar(c, bloque) {
  soltar();
  const lista = await rutinas(bloque);
  c.replaceChildren(h(`<a class="texto-boton d-volver" href="#/deporte"></a>`), h(`<h1 class="titulo"></h1>`));
  c.firstChild.textContent = t("d.volver"); c.children[1].textContent = t(`d.${bloque}`);
  const cuerpo = h(`<div class="d-rutinas"></div>`);
  c.append(cuerpo);
  if (!lista.length) { const p = h(`<p class="sec lectura"></p>`); p.textContent = t("d.sinrutinas"); cuerpo.append(p); }
  // Jerarquía: 1 rutinas como pestañas del color del bloque · 2 ejercicios de la elegida con su última carga y su tendencia · 3 editar y crear en pequeño
  if (!seleccion[bloque] || !lista.some((r) => r.id === seleccion[bloque])) seleccion[bloque] = lista[0]?.id;
  const sel = lista.find((r) => r.id === seleccion[bloque]);
  const pest = h(`<div class="d-pest"></div>`); pest.style.setProperty("--color", `var(--c-${bloque})`);
  for (const r of lista) {
    const b = h(`<button type="button"></button>`); b.textContent = r.nombre; b.setAttribute("aria-pressed", String(r.id === seleccion[bloque]));
    b.onclick = () => { seleccion[bloque] = r.id; pintar(c, bloque); };
    pest.append(b);
  }
  if (lista.length) cuerpo.append(pest);
  if (sel) {
    const ejs = h(`<div class="d-ejs2"></div>`);
    if (!sel.ejercicios.length) { const p = h(`<p class="sec"></p>`); p.textContent = t("d.sinejercicios"); ejs.append(p); }
    for (const e of sel.ejercicios) {
      const caja = h(`<div class="d-ej3"><a class="d-ej2"><span class="d-n2"></span><span class="d-k2"></span></a><div class="d-grafico d-mini"></div></div>`);
      const a = caja.firstChild, g = caja.lastChild; a.href = `#/deporte/ejercicio?id=${e.id}`;
      a.children[0].textContent = e.nombre; ejs.append(caja);
      cargas(e.id).then((hist) => {
        if (!hist.length) { a.children[1].textContent = "–"; g.remove(); return; }
        const cal = bloque !== "gimnasio", ult = hist.at(-1);
        a.children[1].textContent = cal ? resumenCarga(ult, true) : `${ult.peso} kg`;
        // evolución: un punto por día (peso máximo, o repeticiones en calistenia y escalada)
        const por = new Map(); for (const x of hist) por.set(x.fecha, Math.max(por.get(x.fecha) ?? 0, cal ? x.reps : x.peso));
        const puntos = [...por].map(([fe, v]) => ({ t: deClave(fe).getTime(), valor: v }));
        if (puntos.length === 1) puntos.push({ t: puntos[0].t + 864e5, valor: null });
        limpias.push(linea(g, { puntos, unidad: cal ? "rep" : "kg", color: `var(--c-${bloque})`, alto: 130 }));
      });
    }
    cuerpo.append(ejs);
    const ed = h(`<button type="button" class="texto-boton"></button>`); ed.textContent = t("d.editarrutina"); ed.onclick = () => editor(c, bloque, sel); cuerpo.append(ed);
  }
  const nueva = h(`<button type="button" class="texto-boton"></button>`);
  nueva.textContent = t("d.nuevarutina");
  nueva.onclick = () => editor(c, bloque, { id: nuevoId("r"), bloque, nombre: "", ejercicios: [] }, true);
  cuerpo.append(nueva);
}

function editor(c, bloque, original, esNueva = false) {
  const r = structuredClone(original);
  c.replaceChildren(h(`<h1 class="titulo"></h1>`));
  c.firstChild.textContent = esNueva ? t("d.nuevarutina") : r.nombre;
  const caja = h(`<div class="f-editor"></div>`);
  c.append(caja);
  const dibujar = () => {
    caja.replaceChildren();
    const nombre = h(`<div class="campo"><p class="rotulo"></p><input class="entrada" type="text" autocomplete="off"></div>`);
    nombre.firstChild.textContent = t("d.nombre"); nombre.lastChild.value = r.nombre;
    nombre.lastChild.oninput = (e) => { r.nombre = e.target.value; };
    // días fijos de la semana: la rutina se pone sola en el calendario
    const dias = h(`<div class="campo"><p class="rotulo"></p><div class="d-pest d-dias"></div></div>`); dias.firstChild.textContent = t("d.repetir");
    for (let i = 0; i < 7; i++) {
      const b = h(`<button type="button"></button>`); b.textContent = t(`dia.c.${i}`); b.setAttribute("aria-label", t(`dia.${i}`));
      const on = () => (r.dias || []).includes(i); b.setAttribute("aria-pressed", String(on()));
      b.onclick = () => { r.dias = on() ? r.dias.filter((x) => x !== i) : [...(r.dias || []), i]; b.setAttribute("aria-pressed", String(on())); };
      dias.lastChild.append(b);
    }
    dias.lastChild.style.setProperty("--color", `var(--c-${bloque})`);
    caja.append(nombre, dias, h(`<p class="rotulo"></p>`));
    caja.lastChild.textContent = t("d.ejercicios");
    r.ejercicios.forEach((e, i) => {
      const f = h(`<div class="f-fila-ed"><input class="entrada d-ej" type="text" autocomplete="off"><button type="button" class="texto-boton"></button></div>`);
      f.firstChild.value = e.nombre; f.firstChild.oninput = (x) => { e.nombre = x.target.value; };
      f.lastChild.textContent = t("f.quitar");
      f.lastChild.onclick = () => { r.ejercicios.splice(i, 1); dibujar(); };
      caja.append(f);
    });
    const mas = h(`<button type="button" class="texto-boton"></button>`);
    mas.textContent = t("d.anadirej");
    mas.onclick = () => { r.ejercicios.push({ id: nuevoId("e"), nombre: "" }); dibujar(); caja.querySelectorAll(".d-ej")[r.ejercicios.length - 1].focus(); };
    const fin = h(`<div class="grupo"></div>`);
    const guardar = h(`<button type="button" class="texto-boton"></button>`);
    guardar.textContent = t("com.guardar"); guardar.style.color = "var(--tinta)"; guardar.style.borderBottomColor = "var(--tinta)";
    guardar.onclick = async () => {
      r.nombre = r.nombre.trim(); r.ejercicios = r.ejercicios.map((e) => ({ ...e, nombre: e.nombre.trim() })).filter((e) => e.nombre);
      if (!r.nombre) { caja.querySelector(".entrada").focus(); return; }
      if (r.dias?.length && !r.desde) r.desde = clave(new Date());
      await guardarRutina(r); seleccion[bloque] = r.id; pintar(c, bloque);
    };
    const cancelar = h(`<button type="button" class="texto-boton"></button>`);
    cancelar.textContent = t("com.cancelar"); cancelar.onclick = () => pintar(c, bloque);
    fin.append(guardar, cancelar);
    caja.append(mas, fin);
    if (!esNueva) {
      const borrar = h(`<button type="button" class="texto-boton"></button>`);
      borrar.textContent = t("d.borrarrutina");
      confirmar(borrar, t("d.borrarrutina.aviso"), async () => { await borrarRutina(r.id); pintar(c, bloque); });
      caja.append(borrar);
    }
  };
  dibujar();
}
