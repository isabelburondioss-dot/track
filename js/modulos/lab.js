// Laboratorio de diseño: SOLO para revisar el estilo. Todos los datos de aquí son de EJEMPLO
// y no se usan en la app real (que nunca rellena huecos con datos ficticios).
import { ajustes, guardarAjustes } from "../nucleo/ajustes.js";
import { contraste } from "../nucleo/tema.js";
import { barras, linea, progreso } from "../ui/grafico.js";

const DIA = 86400000;
const crear = (html) => Object.assign(document.createElement("div"), { innerHTML: html });

export function laboratorio(c) {
  const a = ajustes();
  const hoy = new Date(); hoy.setHours(0, 0, 0, 0);
  const salida = [];

  // Datos de ejemplo, fijos (sin azar) para que se vean siempre igual.
  const kcal = [1820, 2140, 1950, null, 2010, 1760, 2230, 1900, null, null, 2050, 1980, 2400, 1870, 2020, 1930, 2100, null, 1840, 1990, 2060, 2170, 1910, 1800, 2000, null, 2080, 1960, 2200, 1890];
  const dias = "LMXJVSD";
  const datosKcal = kcal.map((valor, i) => {
    const f = new Date(hoy - (kcal.length - 1 - i) * DIA);
    return { etiqueta: dias[(f.getDay() + 6) % 7], detalle: new Intl.DateTimeFormat(document.documentElement.lang, { weekday: "long", day: "numeric", month: "short" }).format(f), valor };
  });
  const pesos = [64.2, 64.0, null, 63.8, 63.9, 63.5, null, null, 63.6, 63.2, 63.4, 63.1, 63.3, 62.9].map((valor, i, arr) => ({ t: +hoy - (arr.length - 1 - i) * 3 * DIA, valor }));

  c.append(crear(`
    <p class="rotulo">Laboratorio de diseño · datos de ejemplo, no reales</p>
    <section class="bloque" style="border:0;padding-top:var(--e-4)">
      <p class="rotulo">Opciones de prueba</p>
      <div class="grupo" id="lab-tema"></div>
      <div class="grupo" id="lab-idioma"></div>
      <div class="grupo" id="lab-mov"></div>
    </section>
    <section class="bloque">
      <p class="rotulo">Tipografía · Helvetica</p>
      <p class="cifra">12</p>
      <p class="titulo">días sin fumar</p>
      <p class="lectura">8 horas y 24 minutos. Jerarquía por tamaño y peso, sin recuadros.</p>
      <p class="sec" style="font-size:var(--t-s)">Texto secundario · 13 px · cifras tabulares 1 234 567</p>
      <p class="rotulo">Rótulo · 11 px</p>
    </section>
    <section class="bloque">
      <p class="rotulo">Color · versión legible sobre el fondo actual (contraste mínimo 3:1)</p>
      <div id="lab-colores" style="display:grid;gap:var(--e-2)"></div>
    </section>
    <section class="bloque">
      <p class="rotulo">Barras · consumo diario, objetivo y margen</p>
      <div id="g-barras"></div>
      <p class="rotulo">Los días sin registro llevan trama; un cero sería una barra de 1 px.</p>
    </section>
    <section class="bloque">
      <p class="rotulo">Línea · valores reales, sin suavizar</p>
      <div id="g-linea"></div>
    </section>
    <section class="bloque">
      <p class="rotulo">Progreso hacia un objetivo</p>
      <div class="fila"><span class="titulo">40 %</span><span class="sec" style="font-size:var(--t-s)">12 de 30 días</span></div>
      <div id="g-progreso"></div>
    </section>
  `));

  const opciones = (id, nombre, valores, actual, clave) => {
    const caja = c.querySelector(id);
    caja.append(Object.assign(document.createElement("span"), { className: "rotulo", textContent: nombre }));
    valores.forEach(([valor, rotulo]) => {
      const b = Object.assign(document.createElement("button"), { className: "texto-boton", textContent: rotulo });
      b.setAttribute("aria-pressed", String(valor === actual));
      b.onclick = async () => { await guardarAjustes({ [clave]: valor }); location.reload(); };
      caja.append(b);
    });
  };
  opciones("#lab-tema", "Tema", [["claro", "Claro"], ["oscuro", "Oscuro"], ["sistema", "Sistema"]], a.tema, "tema");
  opciones("#lab-idioma", "Idioma", [["es", "Español"], ["gl", "Galego"]], a.idioma, "idioma");
  opciones("#lab-mov", "Animaciones", [[true, "Sí"], [false, "No"]], a.animaciones, "animaciones");

  const fondo = getComputedStyle(document.documentElement).getPropertyValue("--papel").trim();
  const nombres = { alimentacion: "Alimentación", gimnasio: "Gimnasio", calistenia: "Calistenia y escalada", fumar: "Dejar de fumar", inicio: "Inicio" };
  const cajaColores = c.querySelector("#lab-colores");
  for (const [k, n] of Object.entries(nombres)) {
    const hex = getComputedStyle(document.documentElement).getPropertyValue(`--c-${k}`).trim();
    cajaColores.append(crear(`<div class="muestra"><i style="background:var(--c-${k})"></i><span>${n}</span><span>${hex} · ${contraste(hex, fondo).toFixed(1)}:1</span></div>`).firstChild);
  }

  salida.push(
    barras(c.querySelector("#g-barras"), { datos: datosKcal, unidad: "kcal", color: "var(--c-alimentacion)", objetivo: 2000, margen: 150, vacio: "sin registro" }),
    linea(c.querySelector("#g-linea"), { puntos: pesos, unidad: "kg", color: "var(--tinta)" }),
  );
  progreso(c.querySelector("#g-progreso"), { valor: 12, meta: 30, color: "var(--c-fumar)" });
  return () => salida.forEach((f) => f());
}
