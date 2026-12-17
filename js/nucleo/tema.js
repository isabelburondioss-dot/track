// Tema: claro / oscuro / sistema, y colores siempre legibles.
//
// Problema: los colores de módulo (por ejemplo el verde #92945d) no se leen
// como texto sobre blanco. Solución: se usan solo en gráficos e indicadores, y
// aquí se calcula, para cada color, una versión con contraste suficiente (3:1,
// el mínimo para elementos gráficos) sobre el fondo actual. Si la persona elige
// un color muy claro, se oscurece hasta que se vea; el texto va siempre en tinta.

const consulta = matchMedia("(prefers-color-scheme: dark)");

const aRGB = (hex) => { const n = parseInt(hex.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
const aHex = (rgb) => "#" + rgb.map((v) => Math.round(v).toString(16).padStart(2, "0")).join("");

// Luminancia relativa (WCAG) y razón de contraste.
function luminancia([r, g, b]) {
  const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
}
export function contraste(hexA, hexB) {
  const [a, b] = [luminancia(aRGB(hexA)), luminancia(aRGB(hexB))].sort((x, y) => y - x);
  return (a + 0.05) / (b + 0.05);
}

// Mezcla el color hacia blanco (fondo oscuro) o hacia negro (fondo claro) hasta lograr el contraste.
export function legibleSobre(hex, fondo, minimo = 3) {
  if (contraste(hex, fondo) >= minimo) return hex;
  const destino = luminancia(aRGB(fondo)) < 0.5 ? [255, 255, 255] : [0, 0, 0];
  const base = aRGB(hex);
  for (let p = 0.04; p <= 1; p += 0.04) {
    const mezcla = aHex(base.map((v, i) => v + (destino[i] - v) * p));
    if (contraste(mezcla, fondo) >= minimo) return mezcla;
  }
  return aHex(destino);
}

export const esOscuro = () => document.documentElement.dataset.tema === "oscuro";

export function aplicarTema(a) {
  const raiz = document.documentElement;
  const oscuro = a.tema === "oscuro" || (a.tema === "sistema" && consulta.matches);
  raiz.dataset.tema = oscuro ? "oscuro" : "claro";
  raiz.dataset.movimiento = a.animaciones ? "normal" : "reducido";
  const fondo = getComputedStyle(raiz).getPropertyValue("--papel").trim() || (oscuro ? "#0f100e" : "#fdfdfb");
  for (const [modulo, hex] of Object.entries(a.colores)) raiz.style.setProperty(`--c-${modulo}`, legibleSobre(hex, fondo));
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", fondo);
}

// Si la persona usa «sistema», seguir los cambios del iPhone en vivo.
export function vigilarSistema(fn) { consulta.addEventListener("change", fn); }
