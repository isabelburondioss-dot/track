// Módulo «Dejar de fumar» (fase 4): tiempo sin fumar, objetivos, indicadores,
// cronología de recuperación y gestión de intentos. Todos los datos salen de
// ajustes().fumar; los intentos anteriores se guardan en fumar.intentos.
import { t } from "../nucleo/i18n.js";
import { ajustes, guardarAjustes, parte } from "../nucleo/ajustes.js";
import { progreso } from "../ui/grafico.js";
import { Helecho } from "../nube/helecho.js";
import { h, aLocal, isoALocal, analizarNumero } from "../ui/campos.js";

const texto = (el, v) => { el.textContent = v; return el; };
const MIN = 60000, HORA = 3600000, DIA = 86400000;
const nf = (v, dec = 0) => new Intl.NumberFormat(document.documentElement.lang, { maximumFractionDigits: dec }).format(v);
const dinero = (v) => `${nf(v, v < 100 ? 2 : 0)} ${t("u.eur")}`;
const fechaCorta = (d) => new Intl.DateTimeFormat(document.documentElement.lang, { dateStyle: "medium" }).format(d);

// Cronología de recuperación: información general de fuentes sanitarias (OMS, CDC, NHS).
// Sin porcentajes ni afirmaciones personalizadas. [horas desde el último cigarrillo, clave de texto, rótulo]
const RECUPERACION = [
  [1 / 3, "f.rec.20min", "f.t.20min"],
  [12, "f.rec.12h", "f.t.12h"],
  [48, "f.rec.48h", "f.t.48h"],
  [24 * 14, "f.rec.2sem", "f.t.2sem"],
  [24 * 30, "f.rec.1mes", "f.t.1mes"],
  [24 * 365, "f.rec.1ano", "f.t.1ano"],
  [24 * 365 * 5, "f.rec.5anos", "f.t.5anos"],
  [24 * 365 * 10, "f.rec.10anos", "f.t.10anos"],
];

export function fumar(c) {
  const a0 = ajustes().fumar;
  if (!a0.ultimo) { c.append(h(`<p class="lectura sec"></p>`)); c.firstChild.textContent = t("f.sinfecha"); return; }

  // Lo que cambia con el paso del tiempo se actualiza sin repintar la pantalla entera.
  const vivos = [];
  const vivo = (nodo, fn) => { vivos.push([nodo, fn]); fn(nodo); return nodo; };
  const fum = () => ajustes().fumar;
  const transcurrido = () => Math.max(0, Date.now() - new Date(fum().ultimo));

  const seccion = (rotulo) => {
    const b = h(`<section class="bloque"><p class="rotulo"></p></section>`);
    b.firstChild.textContent = rotulo; c.append(b); return b;
  };

  // ---------- 1 · indicador principal ----------
  const principal = h(`<section class="f-principal"></section>`);
  principal.append(
    vivo(h(`<p class="cifra"></p>`), (n) => { n.textContent = Math.floor(transcurrido() / DIA); }),
    vivo(h(`<p class="f-dias"></p>`), (n) => { n.textContent = t("f.sinfumar"); }),
    vivo(h(`<p class="lectura"></p>`), (n) => {
      const ms = transcurrido(), hh = Math.floor((ms % DIA) / HORA), mm = Math.floor((ms % HORA) / MIN);
      n.textContent = t("f.resto", { h: hh, m: mm });
    }),
  );
  // (el indicador principal se coloca bajo el helecho)

  // ---------- helecho 3D y línea temporal ----------
  // Un helecho distinto por intento (la semilla es el número de intento), siempre el mismo para ese intento.
  const reducido = matchMedia("(prefers-reduced-motion: reduce)").matches || !ajustes().animaciones;
  const hoy = () => transcurrido() / DIA;
  const bHel = h(`<section class="f-helecho"><div class="f-lienzo"></div><div class="f-tiempo"><input type="range" min="0" step="0.01" aria-label=""><p class="f-fecha"></p></div><div class="grupo"></div><p class="rotulo f-nota"></p></section>`);
  c.append(bHel, principal);
  const [lienzo, tiempo, acciones, notaHel] = bHel.children;
  tiempo.hidden = true;   // la línea del tiempo se retiró de la vista (Isabel, 17-12): el helecho solo muestra hoy
  const helecho = new Helecho(lienzo, { semilla: 7001 + 97 * fum().intentos.length, dia: hoy(), reducido });
  const barra = tiempo.querySelector("input"), fechaHel = tiempo.querySelector(".f-fecha");
  barra.setAttribute("aria-label", t("f.linea"));
  let siguiendo = true;   // mientras la barra esté en «hoy», el helecho sigue creciendo en vivo
  const etiqueta = (d) => {
    const dia = new Date(new Date(fum().ultimo).getTime() + d * DIA);
    fechaHel.textContent = `${t("f.dia", { n: Math.floor(d) })} · ${fechaCorta(dia)}`;
  };
  const sincronizar = () => { barra.max = hoy(); if (siguiendo) { barra.value = hoy(); helecho.ponerDia(hoy()); etiqueta(hoy()); } };
  sincronizar();
  barra.oninput = () => { siguiendo = Number(barra.value) >= hoy() - 0.02; helecho.ponerDia(Number(barra.value)); etiqueta(Number(barra.value)); };
  const botRepro = h(`<button type="button" class="texto-boton"></button>`);
  botRepro.textContent = t("f.reproducir");
  botRepro.onclick = () => helecho.reproducir(hoy(), 9, (d) => { barra.value = d; etiqueta(d); });
  const botHoy = h(`<button type="button" class="texto-boton"></button>`);
  botHoy.textContent = t("f.hoy");
  botHoy.onclick = () => { siguiendo = true; sincronizar(); };
  acciones.append(botRepro, botHoy);
  notaHel.textContent = t("f.helecho.nota");
  vivos.push([null, sincronizar]);

  // ---------- 2 · objetivo actual ----------
  const objetivos = () => [...fum().objetivosDias].sort((x, y) => x - y);
  const bObj = seccion(t("f.objetivo"));
  const cuerpoObj = h(`<div class="f-obj"></div>`);
  const grafico = h(`<div></div>`);
  const filas = h(`<div class="f-cifras"></div>`);
  bObj.append(cuerpoObj);
  // Objetivos en una sola franja: cada tramo es un objetivo (de uno al siguiente) y se rellena según los días; sin porcentajes.
  const pintarObjetivo = () => {
    const dias = transcurrido() / DIA, lista = objetivos();
    cuerpoObj.replaceChildren();
    if (!lista.length) { cuerpoObj.append(h(`<p class="sec"></p>`)); cuerpoObj.firstChild.textContent = t("f.sinobjetivo"); return; }
    const eti = (d) => d % 365 === 0 ? `${d / 365} ${t("f.u.ano")}` : d >= 30 && d % 30 === 0 ? `${d / 30} ${t("f.u.mes")}` : d === 365 ? `1 ${t("f.u.ano")}` : d % 7 === 0 ? `${d / 7} ${t("f.u.sem")}` : String(d);
    // línea temporal: una barra continua dividida en retos; cada tramo empieza donde acaba el anterior y se marca con su fecha límite
    const fila = h(`<div class="f-linea"><div class="f-tramos"></div><div class="f-etis"></div></div>`);
    const tramos = fila.firstChild, etis = fila.lastChild;
    const total = lista.length;
    lista.forEach((d, i) => {
      const prev = i ? lista[i - 1] : 0, p = Math.max(0, Math.min(1, (dias - prev) / (d - prev)));
      const tr = h(`<div class="f-tramo"><i></i></div>`); tr.firstChild.style.width = `${p * 100}%`;
      tr.dataset.estado = p >= 1 ? "hecho" : p > 0 ? "actual" : "futuro"; tramos.append(tr);
      const e = h(`<span></span>`); e.textContent = eti(d); e.style.left = `${((i + 1) / total) * 100}%`; e.dataset.estado = tr.dataset.estado; etis.append(e);
    });

    cuerpoObj.append(fila);
  };
  pintarObjetivo();
  vivos.push([null, pintarObjetivo]);

  const pintarSucesivos = () => {};   // la lista de texto se sustituyó por la franja visual
  const botEditar = h(`<button type="button" class="texto-boton"></button>`);
  botEditar.textContent = t("f.editarobj");
  bObj.append(botEditar);
  botEditar.onclick = () => {
    const caja = h(`<div class="f-editor"></div>`);
    let valores = objetivos();
    const pintarEditor = () => {
      caja.replaceChildren(...valores.map((v, i) => {
        const f = h(`<div class="f-fila-ed"><input class="entrada" type="text" inputmode="numeric"><span class="unidad"></span><button type="button" class="texto-boton"></button></div>`);
        const [inp, u, q] = f.children;
        inp.value = v; u.textContent = t("u.dias"); q.textContent = t("f.quitar");
        inp.oninput = () => { valores[i] = analizarNumero(inp.value); };
        q.onclick = () => { valores.splice(i, 1); pintarEditor(); };
        return f;
      }));
      const mas = h(`<button type="button" class="texto-boton"></button>`);
      mas.textContent = t("f.anadir");
      mas.onclick = () => { valores.push(null); pintarEditor(); caja.querySelectorAll("input")[valores.length - 1].focus(); };
      const guardar = h(`<button type="button" class="texto-boton"></button>`);
      guardar.textContent = t("com.guardar");
      guardar.style.color = "var(--tinta)"; guardar.style.borderBottomColor = "var(--tinta)";
      guardar.onclick = async () => {
        const limpios = [...new Set(valores.filter((v) => v != null && v > 0))].sort((x, y) => x - y);
        await guardarAjustes({ fumar: { ...fum(), objetivosDias: limpios } });
        caja.remove(); botEditar.hidden = false; pintarObjetivo(); pintarSucesivos();
      };
      const cancelar = h(`<button type="button" class="texto-boton"></button>`);
      cancelar.textContent = t("com.cancelar");
      cancelar.onclick = () => { caja.remove(); botEditar.hidden = false; };
      caja.append(h(`<div class="grupo"></div>`));
      caja.lastChild.append(mas, guardar, cancelar);
    };
    pintarEditor();
    botEditar.hidden = true;
    bObj.append(caja);
  };

  // ---------- 3 · indicadores secundarios ----------
  const bSec = seccion(t("f.indicadores"));
  const rejilla = h(`<div class="f-cifras f-sec"></div>`);
  const dato = (rotulo, fn) => {
    const d = h(`<div><p class="rotulo"></p><p class="f-n"></p></div>`);
    d.children[0].textContent = rotulo;
    vivo(d.children[1], fn);
    return d;
  };
  const cigDia = () => fum().cigDia, precioCig = () => (fum().precio != null && fum().cigPaq ? fum().precio / fum().cigPaq : null);
  rejilla.append(
    dato(t("f.evitados"), (n) => { n.textContent = cigDia() ? nf(Math.floor((transcurrido() / DIA) * cigDia())) : "—"; }),
    dato(t("f.ahorrado"), (n) => { n.textContent = cigDia() && precioCig() != null ? dinero((transcurrido() / DIA) * cigDia() * precioCig()) : "—"; }),
  );
  bSec.append(rejilla, h(`<p class="rotulo f-nota"></p>`));
  bSec.lastChild.textContent = t("f.nota.estimado");

  // ---------- 4 · cronología de recuperación ----------
  const bRec = seccion(t("f.recuperacion"));
  const lista = h(`<ol class="f-crono"></ol>`);
  RECUPERACION.forEach(([horas, texto, rotulo]) => {
    const li = h(`<li><span class="f-marca"></span><span class="f-t"></span><span class="f-x"></span></li>`);
    li.children[1].textContent = t(rotulo); li.children[2].textContent = t(texto);
    vivos.push([li, (n) => n.setAttribute("data-hecho", String(transcurrido() >= horas * HORA))]);
    lista.append(li);
  });
  bRec.append(lista, h(`<p class="rotulo f-nota"></p>`));
  bRec.lastChild.textContent = t("f.fuentes");

  // ---------- 5 · fecha, nuevo intento e histórico ----------
  const bGes = seccion(t("f.gestion"));
  const zona = h(`<div class="f-gestion"></div>`);
  bGes.append(zona);

  // Formulario de fecha y hora: sirve para corregir el último cigarrillo y para un nuevo intento.
  const formulario = (titulo, ayuda, alGuardar) => {
    const f = h(`<div class="f-form"><p class="sec"></p><input class="entrada" type="datetime-local"><p class="f-error rotulo" hidden></p><div class="grupo"></div></div>`);
    f.children[0].textContent = ayuda;
    const inp = f.children[1], err = f.children[2], grupo = f.children[3];
    inp.value = aLocal(new Date()); inp.max = aLocal(new Date());
    const ok = h(`<button type="button" class="texto-boton"></button>`); ok.textContent = titulo;
    ok.style.color = "var(--tinta)"; ok.style.borderBottomColor = "var(--tinta)";
    const no = h(`<button type="button" class="texto-boton"></button>`); no.textContent = t("com.cancelar");
    ok.onclick = async () => {
      const d = new Date(inp.value);
      if (!inp.value || d > new Date()) { err.hidden = false; err.textContent = t("f.error.futuro"); return; }
      if (!(await alGuardar(d, err))) return;
      location.reload();
    };
    grupo.append(ok, no);
    return { f, no, inp };
  };
  const abrir = (boton, titulo, ayuda, alGuardar, inicial) => {
    boton.onclick = () => {
      const { f, no, inp } = formulario(titulo, ayuda, alGuardar);
      if (inicial) inp.value = isoALocal(inicial());
      no.onclick = () => f.replaceWith(boton);
      boton.replaceWith(f);
    };
  };

  const botCorregir = h(`<button type="button" class="texto-boton"></button>`);
  botCorregir.textContent = t("f.corregir");
  abrir(botCorregir, t("com.guardar"), t("f.corregir.ayuda"), async (d, err) => {
    const prev = fum().intentos.at(-1);   // la fecha corregida no puede ser anterior al fin del intento previo
    if (prev && d < new Date(prev.fin)) { err.hidden = false; err.textContent = t("f.error.previo"); return false; }
    await guardarAjustes({ fumar: { ...fum(), ultimo: d.toISOString() } });
    return true;
  }, () => new Date(fum().ultimo));

  const botNuevo = h(`<button type="button" class="texto-boton"></button>`);
  botNuevo.textContent = t("f.nuevo");
  abrir(botNuevo, t("f.nuevo.ok"), t("f.nuevo.ayuda"), async (d, err) => {
    if (d <= new Date(fum().ultimo)) { err.hidden = false; err.textContent = t("f.error.anterior"); return false; }
    await guardarAjustes({ fumar: { ...fum(), intentos: [...fum().intentos, { inicio: fum().ultimo, fin: d.toISOString() }], ultimo: d.toISOString() } });
    return true;
  });
  zona.append(botCorregir, botNuevo);

  // Vista serena: solo el helecho y el tiempo. Todo lo demás queda recogido tras «Ver más».
  // Visible siempre: próximo objetivo con su barra, y cuatro cifras en casillas. Lo demás, tras «Ver más».
  const sig = h(`<div class="f-sig"><p class="f-sigt"></p><div class="f-bar"><i></i></div></div>`);
  vivo(sig, (n) => {
    const dias = transcurrido() / DIA, prox = objetivos().find((d) => dias < d);
    n.hidden = prox == null; if (prox == null) return;
    n.children[0].textContent = `${t("f.dias", { n: prox })} · ${t(Math.ceil(prox - dias) === 1 ? "f.faltan.uno" : "f.faltan", { n: Math.ceil(prox - dias) })}`;
    n.querySelector("i").style.width = `${Math.min(100, (dias / prox) * 100)}%`;
  });
  rejilla.className = "rej-s f-tiles";
  const resto = [...c.children].slice([...c.children].indexOf(principal) + 1).filter((x) => x !== bSec);
  bSec.remove();
  const detalle = h(`<div class="f-detalle" hidden></div>`); detalle.append(...resto);
  c.append(sig, rejilla);
  const mas = h(`<button type="button" class="texto-boton f-mas"></button>`); mas.textContent = t("f.vermas");
  mas.onclick = () => { detalle.hidden = !detalle.hidden; mas.textContent = t(detalle.hidden ? "f.vermas" : "f.vermenos"); if (!detalle.hidden) mas.scrollIntoView({ behavior: "smooth", block: "start" }); };
  c.append(mas, detalle);
  // piezas que Isabel apaga en Ajustes
  for (const [k, nodos] of [["helecho", [bHel]], ["objetivo", [sig, bObj]], ["ahorro", [rejilla]], ["recuperacion", [bRec]]]) if (!parte("fum", k)) nodos.forEach((n) => n.remove());
  // Refresco cada 30 s; se detiene al salir de la pantalla.
  const refrescar = () => vivos.forEach(([n, fn]) => fn(n));
  const reloj = setInterval(refrescar, 30000);
  refrescar();
  return () => { clearInterval(reloj); helecho.destruir(); };
}
