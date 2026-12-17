// Gráficos de Track en SVG. Reglas: líneas finas, barras rectangulares, sin
// suavizado, sin degradados ni sombras, escalas visibles, unidades visibles.
// Un dato ausente (null) NUNCA se dibuja como cero.

const NS = "http://www.w3.org/2000/svg";
const el = (tag, attrs = {}, hijos = []) => {
  const n = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
  hijos.forEach((h) => n.append(h));
  return n;
};
const texto = (x, y, s, attrs = {}) => el("text", { x, y, ...attrs }, [s]);
const num = (v) => new Intl.NumberFormat(document.documentElement.lang || "es").format(Math.round(v * 10) / 10);

// Dibuja de nuevo si cambia el ancho del contenedor (giro, ventana…).
function montar(contenedor, pintar) {
  contenedor.classList.add("grafico");
  let ancho = 0;
  const ro = new ResizeObserver(() => {
    if (contenedor.clientWidth === ancho) return;
    ancho = contenedor.clientWidth;
    pintar(ancho);
  });
  ro.observe(contenedor);
  return () => ro.disconnect();
}

// Valor más redondo por encima del máximo, para que la escala sea limpia.
function tope(max) {
  const p = 10 ** Math.floor(Math.log10(max || 1));
  return [1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10].map((m) => m * p).find((v) => v >= max) || max;
}

// -------------------------------------------------------------- BARRAS
// datos: [{ etiqueta: "L", detalle: "lunes 3", valor: 1850 | null }]
// Para el consumo calórico: objetivo y margen (±) opcionales.
export function barras(contenedor, { datos, unidad = "", color = "var(--tinta)", objetivo, margen = 0, alto = 180, vacio = "sin registro" }) {
  const lectura = document.createElement("p");
  lectura.className = "lectura-grafico";
  lectura.textContent = " ";
  const cuerpo = document.createElement("div");
  contenedor.replaceChildren(lectura, cuerpo);

  return montar(cuerpo, (W) => {
    const M = { s: 18, i: 22, d: 38 };
    const H = alto, base = H - M.i;
    const maxDato = Math.max(0, ...datos.map((d) => d.valor ?? 0), objetivo ? objetivo + margen : 0);
    const max = tope(maxDato * 1.05);
    const y = (v) => M.s + (base - M.s) * (1 - v / max);
    const paso = (W - M.d) / datos.length, ancho = Math.max(2, paso * 0.58);
    const svg = el("svg", { viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": unidad });

    // patrón para «sin dato»: trama fina, distinta de una barra a cero
    svg.append(el("defs", {}, [el("pattern", { id: "ausente", width: 4, height: 4, patternUnits: "userSpaceOnUse", patternTransform: "rotate(45)" },
      [el("line", { x1: 0, y1: 0, x2: 0, y2: 4, stroke: "var(--tinta-2)", "stroke-width": 0.8 })])]));

    // retícula discreta y escala a la derecha, con unidad
    [0, max / 2, max].forEach((v) => {
      svg.append(el("line", { x1: 0, x2: W - M.d + 6, y1: y(v), y2: y(v), stroke: "var(--linea)", "stroke-width": 1 }));
      svg.append(texto(W, y(v) + 3.5, num(v), { "text-anchor": "end" }));
    });
    svg.append(texto(W, M.s - 12, unidad, { "text-anchor": "end" }));

    // banda del margen de tolerancia (discreta) y línea del objetivo
    if (objetivo && margen) {
      svg.append(el("rect", { x: 0, y: y(objetivo + margen), width: W - M.d + 6, height: y(objetivo - margen) - y(objetivo + margen), fill: "var(--velo)" }));
    }
    const seleccion = el("rect", { y: M.s, height: base - M.s, fill: "var(--velo)", opacity: 0 });
    svg.append(seleccion);

    datos.forEach((d, i) => {
      const x = i * paso + (paso - ancho) / 2;
      if (d.valor == null) {
        svg.append(el("rect", { x, y: base - 12, width: ancho, height: 12, fill: "url(#ausente)", opacity: 0.55 }));
      } else {
        const h = Math.max(1, base - y(d.valor));
        svg.append(el("rect", { x, y: base - h, width: ancho, height: h, fill: color, class: "barra-anim", style: `animation-delay:${i * 12}ms` }));
      }
      if (datos.length <= 31 || i % 5 === 0) svg.append(texto(i * paso + paso / 2, H - 6, d.etiqueta, { "text-anchor": "middle" }));
    });
    if (objetivo) {
      svg.append(el("line", { x1: 0, x2: W - M.d + 6, y1: y(objetivo), y2: y(objetivo), stroke: "var(--tinta)", "stroke-width": 1 }));
      svg.append(texto(0, y(objetivo) - 4, `${num(objetivo)} ${unidad}`, { fill: "var(--tinta)" }));
    }
    svg.append(el("line", { x1: 0, x2: W - M.d + 6, y1: base, y2: base, stroke: "var(--tinta)", "stroke-width": 1 }));

    // lectura directa del dato al tocar o pasar el dedo
    const leer = (e) => {
      const r = svg.getBoundingClientRect();
      const i = Math.min(datos.length - 1, Math.max(0, Math.floor(((e.clientX - r.left) / r.width * W) / paso)));
      const d = datos[i];
      seleccion.setAttribute("x", i * paso); seleccion.setAttribute("width", paso); seleccion.setAttribute("opacity", 1);
      lectura.replaceChildren(`${d.detalle ?? d.etiqueta} · `, Object.assign(document.createElement("b"), { textContent: d.valor == null ? vacio : `${num(d.valor)} ${unidad}` }));
    };
    svg.addEventListener("pointerdown", leer);
    svg.addEventListener("pointermove", (e) => { if (e.buttons || e.pointerType === "touch") leer(e); });
    cuerpo.replaceChildren(svg);
  });
}

// --------------------------------------------------------------- LÍNEA
// puntos: [{ t: milisegundos, valor: número | null }]. La línea se corta donde hay null.
// La escala NO empieza en cero (peso): se rotulan el mínimo y el máximo del eje.
export function linea(contenedor, { puntos, unidad = "", color = "var(--tinta)", referencia, techo, alto = 170, formatoFecha, vacio = "sin registro" }) {
  const lectura = document.createElement("p");
  lectura.className = "lectura-grafico";
  lectura.textContent = " ";
  const cuerpo = document.createElement("div");
  contenedor.replaceChildren(lectura, cuerpo);
  const fecha = formatoFecha || ((t) => new Intl.DateTimeFormat(document.documentElement.lang || "es", { day: "numeric", month: "short" }).format(t));

  return montar(cuerpo, (W) => {
    const M = { s: 18, i: 22, d: 38 };
    const H = alto, base = H - M.i;
    const reales = puntos.filter((p) => p.valor != null);
    if (!reales.length) { cuerpo.replaceChildren(); return; }
    const vals = reales.map((p) => p.valor).concat(referencia != null ? [referencia] : []);
    let min = Math.min(...vals), max = Math.max(...vals);
    if (techo != null) max = Math.max(max, techo);   // deja sitio por encima de la referencia por si se pasa
    const colchon = (max - min || 1) * 0.12; min -= colchon; max += colchon;
    const t0 = puntos[0].t, t1 = puntos[puntos.length - 1].t || t0 + 1;
    const ancho = W - M.d;
    const x = (t) => ((t - t0) / (t1 - t0 || 1)) * ancho;
    const y = (v) => M.s + (base - M.s) * (1 - (v - min) / (max - min));
    const svg = el("svg", { viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": unidad });

    [min, (min + max) / 2, max].forEach((v) => {
      const cerca = referencia != null && Math.abs(y(v) - y(referencia)) < 20;   // la etiqueta de la referencia manda
      svg.append(el("line", { x1: 0, x2: ancho + 6, y1: y(v), y2: y(v), stroke: "var(--linea)" }));
      if (!cerca) svg.append(texto(W, y(v) + 3.5, num(max - min > 20 ? Math.round(v) : v), { "text-anchor": "end" }));
    });
    svg.append(texto(W, M.s - 12, unidad, { "text-anchor": "end" }));
    if (referencia != null) {
      svg.append(el("line", { x1: 0, x2: ancho + 6, y1: y(referencia), y2: y(referencia), stroke: "var(--tinta)", "stroke-dasharray": "2 3" }));
      svg.append(texto(0, y(referencia) - 4, `${num(referencia)} ${unidad}`, { fill: "var(--tinta)" }));
    }
    // tramos continuos, sin curvas
    let tramo = [];
    const cerrar = () => { if (tramo.length > 1) svg.append(el("polyline", { points: tramo.join(" "), fill: "none", stroke: color, "stroke-width": 1.25, "stroke-linejoin": "miter" })); tramo = []; };
    puntos.forEach((p) => { if (p.valor == null) cerrar(); else tramo.push(`${x(p.t).toFixed(1)},${y(p.valor).toFixed(1)}`); });
    cerrar();
    reales.forEach((p) => svg.append(el("circle", { cx: x(p.t), cy: y(p.valor), r: 2.4, fill: color })));
    svg.append(texto(0, H - 6, fecha(t0)), texto(ancho, H - 6, fecha(t1), { "text-anchor": "end" }));
    const marca = el("circle", { r: 5, fill: "none", stroke: "var(--tinta)", opacity: 0 });
    svg.append(marca);

    const leer = (e) => {
      const r = svg.getBoundingClientRect();
      const px = ((e.clientX - r.left) / r.width) * W;
      const p = reales.reduce((a, b) => (Math.abs(x(b.t) - px) < Math.abs(x(a.t) - px) ? b : a));
      marca.setAttribute("cx", x(p.t)); marca.setAttribute("cy", y(p.valor)); marca.setAttribute("opacity", 1);
      lectura.replaceChildren(`${fecha(p.t)} · `, Object.assign(document.createElement("b"), { textContent: `${num(p.valor)} ${unidad}` }));
    };
    svg.addEventListener("pointerdown", leer);
    svg.addEventListener("pointermove", (e) => { if (e.buttons || e.pointerType === "touch") leer(e); });
    cuerpo.replaceChildren(svg);
  });
}

// ------------------------------------------------------------ PROGRESO
// Avance hacia una meta: una pista fina, el tramo recorrido y marcas cada 25 %.
export function progreso(contenedor, { valor, meta, color = "var(--tinta)", unidad = "" }) {
  const p = Math.min(1, valor / meta);
  const svg = el("svg", { viewBox: "0 0 300 28", role: "img", "aria-label": `${Math.round(p * 100)} %`, style: "width:100%;display:block" });
  svg.append(el("rect", { x: 0, y: 3, width: 300, height: 6, fill: "var(--velo)" }));
  svg.append(el("rect", { x: 0, y: 3, width: 300 * p, height: 6, fill: color, class: "barra-anim", style: "transform-origin:left;animation-name:ancho" }));
  [0, 0.25, 0.5, 0.75, 1].forEach((m) => {
    svg.append(el("line", { x1: 300 * m || 0.5, x2: 300 * m || 0.5, y1: 3, y2: 12, stroke: "var(--tinta)", "stroke-width": 1 }));
    svg.append(texto(Math.min(300, Math.max(0, 300 * m)), 25, `${m * 100} %`, { "text-anchor": m === 0 ? "start" : m === 1 ? "end" : "middle" }));
  });
  contenedor.classList.add("grafico");
  contenedor.replaceChildren(svg);
}
