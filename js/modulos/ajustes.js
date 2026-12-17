// Pantalla de Ajustes. Cada dato se edita con la misma pregunta del onboarding
// (sin repetirlo). Los interruptores simples (idioma, tema, módulos…) van en línea.
import { t, cargarIdioma } from "../nucleo/i18n.js";
import { ajustes, guardarAjustes, borrarModulo } from "../nucleo/ajustes.js";
import { exportarTodo, importarTodo, borrarBaseDeDatos } from "../nucleo/almacen.js";
import { cargarDemo } from "../nucleo/demo.js";
import { aplicarTema } from "../nucleo/tema.js";
import { flujo, respuestas, aAjustes } from "./onboarding.js";
import { h, confirmar, isoALocal } from "../ui/campos.js";

const num = (v, u = "") => (v == null ? "—" : `${new Intl.NumberFormat(document.documentElement.lang).format(v)}${u ? " " + u : ""}`);
const fecha = (iso) => (iso ? new Intl.DateTimeFormat(document.documentElement.lang, { dateStyle: "medium", timeStyle: "short" }).format(new Date(iso)) : "—");

export function pantallaAjustes(c) {
  const lista = () => { c.replaceChildren(); pintar(); };
  const recargar = () => location.reload();

  // Edita con el motor del onboarding solo las preguntas indicadas.
  const editar = (ids) => {
    const r = respuestas(ajustes());
    if (ids.includes("colores")) r.personalizar = true;
    flujo(c, {
      r, ids, textoFinal: "com.guardar", alSalir: () => { aplicarTema(ajustes()); lista(); },
      alTerminar: async (r) => {
        const cambios = aAjustes(r, ajustes());
        await guardarAjustes(cambios);
        await cargarIdioma(cambios.idioma);
        recargar();
      },
    });
  };

  const bloque = (titulo) => { const b = h(`<section class="bloque aj-bloque"><p class="rotulo"></p></section>`); b.querySelector("p").textContent = titulo; c.append(b); return b; };

  // Fila con valor que se edita al pulsar.
  const fila = (b, rotulo, valor, ids) => {
    const f = h(`<button type="button" class="fila-aj"><span></span><span class="sec"></span></button>`);
    f.children[0].textContent = rotulo; f.children[1].textContent = valor;
    f.onclick = () => editar(ids);
    b.append(f);
  };

  // Fila con opciones en línea (una elegida).
  const opciones = (b, rotulo, lista, actual, guardar) => {
    const f = h(`<div class="fila-aj"><span></span><div class="grupo"></div></div>`);
    f.children[0].textContent = rotulo;
    if (lista.length === 2 && lista[0][0] === true && lista[1][0] === false) {   // sí/no: un solo interruptor en vez de dos palabras
      const x = h(`<button type="button" class="interruptor" role="switch"><i></i></button>`);
      x.setAttribute("aria-checked", String(!!actual)); x.setAttribute("aria-label", rotulo); x.onclick = () => guardar(!actual);
      f.lastChild.append(x); b.append(f); return;
    }
    lista.forEach(([v, r]) => {
      const x = h(`<button type="button" class="texto-boton"></button>`);
      x.textContent = t(r); x.setAttribute("aria-pressed", String(v === actual));
      x.onclick = () => guardar(v);
      f.lastChild.append(x);
    });
    b.append(f);
  };

  function pintar() {
    const a = ajustes();
    c.append(h(`<h1 class="titulo"></h1>`));
    c.firstChild.textContent = t("ajustes.titulo");

    // PERFIL
    let b = bloque(t("aj.perfil"));
    fila(b, t("aj.nombre"), a.nombre || "—", ["nombre"]);
    opciones(b, t("aj.idioma"), [["es", "idioma.es"], ["gl", "idioma.gl"]], a.idioma, async (v) => { await guardarAjustes({ idioma: v }); recargar(); });

    // MÓDULOS
    b = bloque(t("aj.modulos"));
    const sino = [[true, "com.activado"], [false, "com.desactivado"]];
    for (const [k, r] of [["alimentacion", "nav.alimentacion"], ["deporte", "nav.deporte"], ["fumar", "nav.fumar"]]) {
      opciones(b, t(r), sino, a.modulos[k], async (v) => { await guardarAjustes({ modulos: { ...a.modulos, [k]: v } }); recargar(); });
    }
    if (a.modulos.deporte) for (const k of ["gimnasio", "calistenia"]) {
      opciones(b, t(`color.${k}`), sino, a.deportes[k], async (v) => { await guardarAjustes({ deportes: { ...a.deportes, [k]: v } }); recargar(); });
    }

    if (a.modulos.deporte) for (const k of ["fotos", "medidas"]) {
      const cu = { fotos: true, medidas: true, ...(a.cuerpo || {}) };
      opciones(b, t(`aj.cuerpo.${k}`), sino, cu[k], async (v) => { await guardarAjustes({ cuerpo: { ...cu, [k]: v } }); recargar(); });
    }

    // PIEZAS DE CADA SECCIÓN: se pueden apagar una a una
    const PIEZAS = { alimentacion: ["alim", ["kcal", "planificador", "recetario", "compra"]], deporte: ["dep", ["calendario", "hoy", "peso"]], fumar: ["fum", ["helecho", "objetivo", "ahorro", "recuperacion"]] };
    for (const [m, [g, ks]] of Object.entries(PIEZAS)) {
      if (!a.modulos[m]) continue;
      b = bloque(`${t(`nav.${m}`)} · ${t("aj.piezas")}`);
      for (const k of ks) opciones(b, t(`aj.p.${g}.${k}`), sino, a.partes[g][k], async (v) => { await guardarAjustes({ partes: { ...a.partes, [g]: { ...a.partes[g], [k]: v } } }); recargar(); });
    }

    // OBJETIVOS Y PREFERENCIAS
    b = bloque(t("aj.objetivos"));
    if (a.modulos.alimentacion && a.partes.alim.kcal) fila(b, t("aj.kcal"), a.objetivos.kcal == null ? "—" : `${num(a.objetivos.kcal)} kcal${a.objetivos.margen ? " ± " + num(a.objetivos.margen) : ""}`, ["kcal", "margen"]);
    if (a.modulos.deporte) {
      if ((a.deportes.gimnasio || a.deportes.calistenia) && a.partes.dep.calendario) fila(b, t("aj.dias"), a.objetivos.dias.length ? a.objetivos.dias.map((d) => t(`dia.c.${d}`)).join(" ") : "—", ["dias"]);
      if (a.partes.dep.peso) fila(b, t("aj.peso"), num(a.objetivos.peso, "kg"), ["quierePeso", "peso"]);
    }
    if (a.modulos.fumar) {
      fila(b, t("aj.ultimo"), fecha(a.fumar.ultimo), ["ultimo"]);
      if (a.partes.fum.ahorro) fila(b, t("aj.consumo"), a.fumar.cigDia == null ? "—" : `${num(a.fumar.cigDia)} · ${num(a.fumar.cigPaq)} · ${num(a.fumar.precio, "€")}`, ["cigDia", "cigPaq", "precio"]);
      if (a.partes.fum.objetivo) fila(b, t("aj.objdias"), a.fumar.objetivosDias.length ? a.fumar.objetivosDias.map((d) => t("onb.atajo.dias", { n: d })).join(" · ") : "—", ["objDias"]);
    }

    // APARIENCIA
    b = bloque(t("aj.apariencia"));
    opciones(b, t("aj.tema"), [["claro", "tema.claro"], ["oscuro", "tema.oscuro"], ["sistema", "tema.sistema"]], a.tema, async (v) => { await guardarAjustes({ tema: v }); aplicarTema(ajustes()); lista(); });
    fila(b, t("aj.colores"), "", ["colores"]);
    opciones(b, t("aj.animaciones"), [[true, "com.si"], [false, "com.no"]], a.animaciones, async (v) => { await guardarAjustes({ animaciones: v }); aplicarTema(ajustes()); lista(); });

    // DATOS Y PRIVACIDAD
    b = bloque(t("aj.datos"));
    b.append(h(`<p class="sec" style="font-size:var(--t-s);max-width:40ch">${t("aj.datos.nota")}</p>`));
    const exportar = h(`<button type="button" class="fila-aj"><span></span><span class="sec"></span></button>`);
    exportar.children[0].textContent = t("aj.exportar");
    exportar.children[1].textContent = a.ultimaCopia ? fecha(a.ultimaCopia) : t("aj.nunca");
    exportar.onclick = async () => {
      const copia = await exportarTodo();
      const archivo = new File([JSON.stringify(copia, null, 1)], `track-copia-${copia.fecha.slice(0, 10)}.json`, { type: "application/json" });
      if (navigator.canShare?.({ files: [archivo] })) await navigator.share({ files: [archivo] }).catch(() => {});
      else { const u = URL.createObjectURL(archivo); Object.assign(document.createElement("a"), { href: u, download: archivo.name }).click(); setTimeout(() => URL.revokeObjectURL(u), 4000); }
      await guardarAjustes({ ultimaCopia: new Date().toISOString() });
      lista();
    };
    b.append(exportar);
    const demo = h(`<button type="button" class="fila-aj"><span></span><span class="sec"></span></button>`);
    demo.children[0].textContent = t("aj.demo"); demo.children[1].textContent = t("aj.demo.nota");
    confirmar(demo, t("aj.demo.aviso"), async () => { await cargarDemo(); location.hash = "#/"; location.reload(); });
    b.append(demo);

    const restaurar = h(`<label class="fila-aj"><span></span><span class="sec"></span><input type="file" accept="application/json,.json" hidden></label>`);
    restaurar.children[0].textContent = t("aj.restaurar");
    restaurar.children[1].textContent = t("aj.restaurar.nota");
    restaurar.querySelector("input").onchange = async (e) => {
      const f = e.target.files[0]; if (!f) return;
      try {
        const copia = JSON.parse(await f.text());
        if (copia?.app !== "track") throw 0;
        const aviso = h(`<div class="confirmar"><p></p><div class="grupo"><button type="button" class="texto-boton"></button><button type="button" class="texto-boton"></button></div></div>`);
        aviso.querySelector("p").textContent = t("aj.restaurar.aviso", { fecha: fecha(copia.fecha) });
        const [si, no] = aviso.querySelectorAll("button");
        si.textContent = t("com.confirmar"); no.textContent = t("com.cancelar"); si.style.color = "var(--tinta)";
        si.onclick = async () => { await importarTodo(copia); recargar(); };
        no.onclick = lista;
        restaurar.replaceWith(aviso);
      } catch { restaurar.children[1].textContent = t("aj.restaurar.error"); }
    };
    b.append(restaurar);

    opciones(b, t("aj.recordar"), [["semanal", "copia.semanal.c"], ["mensual", "copia.mensual.c"], ["nunca", "copia.nunca.c"]], a.copia, async (v) => { await guardarAjustes({ copia: v }); lista(); });

    // Eliminar (siempre con confirmación)
    for (const [k, r] of [["alimentacion", "nav.alimentacion"], ["deporte", "nav.deporte"], ["fumar", "nav.fumar"]]) {
      const x = h(`<button type="button" class="fila-aj"><span></span><span class="sec"></span></button>`);
      x.children[0].textContent = t("aj.borrarmodulo", { m: t(r) }); x.children[1].textContent = t("aj.borrar");
      confirmar(x, t("aj.borrarmodulo.aviso", { m: t(r) }), async () => { await borrarModulo(k); lista(); });
      b.append(x);
    }
    const todo = h(`<button type="button" class="fila-aj"><span></span><span class="sec"></span></button>`);
    todo.children[0].textContent = t("aj.borrartodo"); todo.children[1].textContent = t("aj.borrar");
    confirmar(todo, t("aj.borrartodo.aviso"), async () => { await borrarBaseDeDatos(); location.hash = "#/"; recargar(); });
    b.append(todo);
  }

  lista();
}
