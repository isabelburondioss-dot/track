// Campos de respuesta del onboarding y de Ajustes. Cada tipo recibe el valor actual
// y llama a «cambiar(nuevoValor)» cada vez que la persona responde.
import { t } from "../nucleo/i18n.js";
import { ajustes, PREDETERMINADOS } from "../nucleo/ajustes.js";
import { aplicarTema, legibleSobre, contraste } from "../nucleo/tema.js";

export const h = (html) => { const d = document.createElement("div"); d.innerHTML = html.trim(); return d.firstElementChild; };
export const analizarNumero = (s) => { const n = parseFloat(String(s).replace(",", ".")); return Number.isFinite(n) ? n : null; };

// fecha ISO ⇄ valor de <input type="datetime-local"> (hora local del móvil)
const dos = (n) => String(n).padStart(2, "0");
export const aLocal = (d) => `${d.getFullYear()}-${dos(d.getMonth() + 1)}-${dos(d.getDate())}T${dos(d.getHours())}:${dos(d.getMinutes())}`;
export const isoALocal = (iso) => (iso ? aLocal(new Date(iso)) : "");

// Fila de opciones tipográficas: la elegida va en tinta, con peso y subrayado fino.
function opciones(p, valor, cambiar, multi) {
  const caja = h(`<div class="opciones"></div>`);
  const sel = new Set(multi ? valor || [] : [valor]);
  const botones = p.opciones.map((o) => {
    const b = h(`<button type="button" class="opcion"></button>`);
    b.textContent = t(o.r);
    b.onclick = () => {
      if (multi) sel.has(o.v) ? sel.delete(o.v) : sel.add(o.v);
      else { sel.clear(); sel.add(o.v); }
      botones.forEach((x, i) => x.setAttribute("aria-pressed", String(sel.has(p.opciones[i].v))));
      cambiar(multi ? [...sel] : o.v);
    };
    return b;
  });
  botones.forEach((b, i) => { b.setAttribute("aria-pressed", String(sel.has(p.opciones[i].v))); caja.append(b); });
  return caja;
}

function colores(r, cambiar) {
  const caja = h(`<div class="colores"></div>`);
  const activos = ["alimentacion", "gimnasio", "calistenia", "fumar", "inicio"].filter((k) =>
    k === "inicio" || (k === "alimentacion" && r.modulos.includes("alimentacion")) || (k === "fumar" && r.modulos.includes("fumar"))
    || ((k === "gimnasio" || k === "calistenia") && r.modulos.includes("deporte") && r.deportes.includes(k)));
  const fondo = () => getComputedStyle(document.documentElement).getPropertyValue("--papel").trim();
  const pintar = () => {
    caja.replaceChildren();
    activos.forEach((k) => {
      const fila = h(`<label class="fila-color"><span class="nombre"></span><input type="color"><span class="vista"></span></label>`);
      fila.querySelector(".nombre").textContent = t(`color.${k}`);
      const entrada = fila.querySelector("input"), vista = fila.querySelector(".vista");
      entrada.value = r.colores[k];
      const info = () => { const l = legibleSobre(r.colores[k], fondo()); vista.textContent = l === r.colores[k] ? r.colores[k] : t("color.ajustado", { hex: l, c: contraste(l, fondo()).toFixed(1) }); };
      info();
      entrada.oninput = () => { r.colores[k] = entrada.value; aplicarTema({ ...ajustes(), colores: r.colores }); info(); cambiar(r.colores); };
      caja.append(fila);
    });
    const restaurar = h(`<button type="button" class="texto-boton"></button>`);
    restaurar.textContent = t("color.restaurar");
    restaurar.onclick = () => { Object.assign(r.colores, PREDETERMINADOS.colores); aplicarTema({ ...ajustes(), colores: r.colores }); pintar(); cambiar(r.colores); };
    caja.append(restaurar);
  };
  pintar();
  return caja;
}

export function campo(p, r, cambiar) {
  const v = r[p.clave];
  if (p.render) return p.render(r, cambiar);
  if (p.tipo === "eleccion") return opciones(p, v, cambiar, false);
  if (p.tipo === "multi") return opciones(p, v, cambiar, true);
  if (p.tipo === "colores") return colores(r, cambiar);

  const caja = h(`<div class="campo"></div>`);
  let entrada;
  if (p.tipo === "texto") {
    entrada = h(`<input class="entrada" type="text" maxlength="40" autocomplete="off" autocapitalize="words" enterkeyhint="done">`);
    entrada.value = v ?? "";
    entrada.oninput = () => cambiar(entrada.value.trim());
  } else if (p.tipo === "numero") {
    entrada = h(`<input class="entrada" type="text" inputmode="decimal" autocomplete="off" enterkeyhint="done">`);
    entrada.value = v ?? "";
    entrada.oninput = () => cambiar(analizarNumero(entrada.value));
    if (p.unidad) caja.append(h(`<span class="unidad">${t(p.unidad)}</span>`));
  } else if (p.tipo === "fechahora") {
    entrada = h(`<input class="entrada" type="datetime-local">`);
    entrada.max = aLocal(new Date());
    entrada.value = v ?? "";
    entrada.oninput = () => cambiar(entrada.value || null);
  }
  caja.prepend(entrada);
  if (p.atajos) {
    const fila = h(`<div class="atajos"></div>`);
    p.atajos.forEach((n) => {
      const b = h(`<button type="button" class="texto-boton"></button>`);
      b.textContent = t("onb.atajo.dias", { n });
      b.onclick = () => { entrada.value = n; cambiar(n); };
      fila.append(b);
    });
    caja.append(fila);
  }
  return caja;
}

// Confirmación en línea (sin ventanas emergentes): el botón se sustituye por «¿Seguro?».
export function confirmar(boton, mensaje, accion) {
  boton.onclick = () => {
    const caja = h(`<div class="confirmar"><p></p><div class="grupo"><button type="button" class="texto-boton"></button><button type="button" class="texto-boton"></button></div></div>`);
    caja.querySelector("p").textContent = mensaje;
    const [si, no] = caja.querySelectorAll("button");
    si.textContent = t("com.confirmar"); no.textContent = t("com.cancelar");
    si.style.color = "var(--tinta)"; si.style.borderBottomColor = "var(--tinta)";
    si.onclick = accion;
    no.onclick = () => caja.replaceWith(boton);
    boton.replaceWith(caja);
  };
}
