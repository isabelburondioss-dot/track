// Datos de EJEMPLO para ver la app llena (gráficos, calendario, helecho…). Todo inventado y reproducible.
// Sustituye los datos de Deporte, Alimentación y Dejar de fumar y los ajustes necesarios; se puede borrar luego desde Ajustes.
import { escribir, limpiarTienda } from "./almacen.js";
import { ajustes, guardarAjustes } from "./ajustes.js";

const clave = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const dia = (n) => { const h = new Date(); return new Date(h.getFullYear(), h.getMonth(), h.getDate() + n); };
function rng(s) { let a = s >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

// Foto de ejemplo: figura abstracta (no es una persona) en tonos neutros.
function fotoEjemplo(i) {
  const cv = document.createElement("canvas"); cv.width = 450; cv.height = 600; const g = cv.getContext("2d");
  const f = g.createLinearGradient(0, 0, 0, 600); f.addColorStop(0, "#9a9a94"); f.addColorStop(1, "#6e6e69"); g.fillStyle = f; g.fillRect(0, 0, 450, 600);
  g.fillStyle = "#d9d8d2"; const w = 120 - i * 6; g.beginPath(); g.ellipse(225, 150, 42, 52, 0, 0, 7); g.fill(); g.fillRect(225 - w / 2, 200, w, 230); g.fillRect(225 - w / 2 + 6, 430, w / 2 - 10, 150); g.fillRect(225 + 4, 430, w / 2 - 10, 150);
  return cv.toDataURL("image/jpeg", 0.7);
}

export async function cargarDemo() {
  const R = rng(20261217), hoy = new Date();
  for (const s of ["rutinas", "plan", "cargas", "peso", "cuerpo", "recetas", "menu", "compra", "consumo"]) await limpiarTienda(s);

  // ---------- Dejar de fumar: último cigarrillo hace 23 días y dos intentos anteriores
  const ult = new Date(hoy.getTime() - 23 * 864e5 - 5 * 36e5);
  const iso = (n, h = 10) => { const d = dia(n); d.setHours(h, 30, 0, 0); return d.toISOString(); };
  await guardarAjustes({
    onboardingHecho: true, creado: ajustes().creado || new Date().toISOString(), nombre: ajustes().nombre || "Isabel",
    modulos: { alimentacion: true, deporte: true, fumar: true }, deportes: { gimnasio: true, calistenia: true },
    objetivos: { kcal: 1900, margen: 150, dias: [0, 1, 2, 3, 4], peso: 66 },
    fumar: { ultimo: ult.toISOString(), cigDia: 12, cigPaq: 20, precio: 5.2, objetivosDias: [7, 14, 30, 60, 90, 120, 180, 240, 365], intentos: [{ inicio: iso(-200), fin: iso(-170) }, { inicio: iso(-120), fin: iso(-95) }] },
  });

  // ---------- Deporte: rutinas, plan y cargas
  const E = (id, nombre) => ({ id, nombre });
  const rutinas = [
    { id: "r-pa", bloque: "gimnasio", nombre: "Pierna A", ejercicios: [E("e-sen", "Sentadilla"), E("e-pmr", "Peso muerto rumano"), E("e-pre", "Prensa"), E("e-zan", "Zancadas")] },
    { id: "r-pb", bloque: "gimnasio", nombre: "Pierna B", ejercicios: [E("e-hip", "Hip thrust"), E("e-cur", "Curl femoral"), E("e-abd", "Abductores")] },
    { id: "r-gl", bloque: "gimnasio", nombre: "Glúteo", ejercicios: [E("e-pat", "Patada de glúteo"), E("e-bul", "Sentadilla búlgara")] },
    { id: "r-ts", bloque: "calistenia", nombre: "Tren superior", ejercicios: [E("e-dom", "Dominadas"), E("e-fon", "Fondos"), E("e-fle", "Flexiones"), E("e-rem", "Remo invertido"), E("e-dex", "Dominadas explosivas"), E("e-mun", "Negativas muscle up")] },
    { id: "r-es", bloque: "calistenia", nombre: "Escalada", ejercicios: [E("e-blo", "Bloques de calentamiento"), E("e-pro", "Proyecto"), E("e-cam", "Campus")] },
  ];
  for (const r of rutinas) await escribir("rutinas", r.id, r);
  const semana = { 0: ["r-pa"], 1: ["r-ts"], 2: ["r-pb"], 3: ["r-gl"], 4: ["r-es"], 5: ["r-es"] };   // lunes=0 … sábado=5
  for (let n = -84; n <= 35; n++) { const d = dia(n), wd = (d.getDay() + 6) % 7; if (semana[wd] && !(n < 0 && R() < 0.12)) await escribir("plan", clave(d), { rutinas: semana[wd] }); }
  const base = { "e-sen": 40, "e-pmr": 35, "e-pre": 90, "e-zan": 12, "e-hip": 50, "e-cur": 25, "e-abd": 35, "e-pat": 15, "e-bul": 10 };
  for (const [id, b] of Object.entries(base)) for (let w = 12; w >= 1; w--) {
    const d = dia(-w * 7 + (id === "e-hip" || id === "e-cur" || id === "e-abd" ? 2 : id === "e-pat" || id === "e-bul" ? 4 : 0));
    if (R() < 0.1) continue;
    const p = Math.round((b * (1 + (12 - w) * 0.018) + (R() - 0.5) * b * 0.05) * 2) / 2;
    await escribir("cargas", `c-${id}-${w}`, { id: `c-${id}-${w}`, ejercicio: id, fecha: clave(d), peso: Math.round(p * 1.05 / 2.5) * 2.5, sets: [0.85, 1, 1, 1.05].map((k) => Math.round((p * k) / 2.5) * 2.5), series: 4, reps: 8 + Math.round(R() * 2) });
  }

  // calistenia y escalada: repeticiones (y lastre en kg cuando lo hay), semana a semana
  const cal = { "e-dom": [6, 8, 0, 10], "e-fon": [8, 12, 0, 15], "e-fle": [15, 24, 0, 0], "e-rem": [8, 12, 0, 0], "e-dex": [3, 6, 0, 5], "e-mun": [2, 5, 0, 0], "e-blo": [6, 10, 0, 0], "e-pro": [2, 5, 0, 0], "e-cam": [4, 8, 0, 0] };
  for (const [id, [r0, r1, , l1]] of Object.entries(cal)) for (let w = 12; w >= 1; w--) {
    if (R() < 0.12) continue;
    const q = (12 - w) / 11, d = dia(-w * 7 + (id === "e-blo" || id === "e-pro" || id === "e-cam" ? 3 : 1));
    await escribir("cargas", `c-${id}-${w}`, { id: `c-${id}-${w}`, ejercicio: id, fecha: clave(d), peso: Math.round((l1 * q) / 2.5) * 2.5, series: 3, reps: Math.round(r0 + (r1 - r0) * q + (R() - 0.5)) });
  }

  // ---------- Peso corporal y medidas
  for (let n = -90; n <= 0; n += 3) { const p = 71.4 - ((n + 90) / 90) * 2.9 + (R() - 0.5) * 0.7; await escribir("peso", `p-${n}`, { id: `p-${n}`, fecha: clave(dia(n)), peso: Math.round(p * 10) / 10 }); }
  const zonas = { culo: [98, -2.4], cintura: [75, -2], cadera: [99, -1.8], muslo: [57.5, -1.1], brazo: [28.5, -0.4], pecho: [88, -0.6] };
  for (const [z, [b, d]] of Object.entries(zonas)) for (let k = 0; k <= 6; k++) { const id = `m-${z}-${k}`; await escribir("cuerpo", id, { id, fecha: clave(dia(-84 + k * 14)), tipo: "medida", zona: z, cm: Math.round((b + (d * k) / 6 + (R() - 0.5) * 0.4) * 10) / 10 }); }
  for (const [i, n] of [[0, -84], [1, -42], [2, -3]]) await escribir("cuerpo", `f-${i}`, { id: `f-${i}`, fecha: clave(dia(n)), tipo: "foto", foto: fotoEjemplo(i) });

  // ---------- Alimentación: recetas, menú y registro
  const G = (cantidad, unidad, nombre) => ({ cantidad, unidad, nombre });
  const recetas = [
    { id: "rc-len", nombre: "Lentejas con verduras", raciones: 4, kcal: 420, ingredientes: [G(400, "g", "Lentejas"), G(2, "", "Zanahoria"), G(1, "", "Cebolla"), G(2, "dientes", "Ajo")], instrucciones: "Sofreír la verdura, añadir las lentejas y cocer 30 minutos." },
    { id: "rc-pas", nombre: "Pasta con tomate y atún", raciones: 2, kcal: 560, ingredientes: [G(200, "g", "Pasta"), G(300, "g", "Tomate triturado"), G(2, "latas", "Atún"), G(1, "", "Cebolla")], instrucciones: "Cocer la pasta y mezclar con la salsa." },
    { id: "rc-arr", nombre: "Arroz con pollo y pimiento", raciones: 4, kcal: 510, ingredientes: [G(300, "g", "Arroz"), G(500, "g", "Pechuga de pollo"), G(2, "", "Pimiento"), G(1, "", "Cebolla")], instrucciones: "Dorar el pollo, añadir el arroz y el caldo." },
    { id: "rc-gar", nombre: "Garbanzos con espinacas", raciones: 4, kcal: 390, ingredientes: [G(400, "g", "Garbanzos cocidos"), G(300, "g", "Espinacas"), G(2, "dientes", "Ajo")], instrucciones: "Saltear el ajo, añadir las espinacas y los garbanzos." },
    { id: "rc-tor", nombre: "Tortilla de calabacín", raciones: 2, kcal: 340, ingredientes: [G(4, "", "Huevos"), G(1, "", "Calabacín"), G(1, "", "Cebolla")], instrucciones: "Pochar las verduras y cuajar con el huevo." },
    { id: "rc-sal", nombre: "Salmón con patata", raciones: 2, kcal: 530, ingredientes: [G(300, "g", "Salmón"), G(400, "g", "Patata"), G(1, "", "Limón")], instrucciones: "Hornear 20 minutos a 200 grados." },
  ];
  for (const r of recetas) await escribir("recetas", r.id, { foto: null, ...r });
  const lun = dia(-((hoy.getDay() + 6) % 7)), ids = ["rc-len", "rc-pas", "rc-arr", "rc-gar", "rc-tor", "rc-sal"];
  for (let i = 0; i < 14; i++) if (i % 7 < 5) { const d = new Date(lun.getFullYear(), lun.getMonth(), lun.getDate() + i); await escribir("menu", clave(d), [{ receta: ids[(i * 2 + (i > 6 ? 1 : 0)) % ids.length], raciones: 2, momento: "comida" }, { receta: ids[(i * 2 + 3) % ids.length], raciones: 1, momento: "cena" }]); }
  const desay = [["Tostadas con tomate y aceite", 290], ["Café con leche", 75], ["Yogur con fruta", 170], ["Avena con plátano", 310], ["Tostada con crema de cacahuete", 280]];
  const cenas = [["Tortilla francesa y ensalada", 380], ["Crema de verduras", 190], ["Merluza con verduras", 330], ["Pizza casera", 620], ["Bocadillo de jamón", 460]];
  const comidas = recetas.map((r) => [r.nombre, r.kcal]);
  const snacks = [["Almendras", 175], ["Plátano", 105], ["Chocolate negro", 90], ["Manzana", 80], ["Galletas", 140]];
  for (let n = -75; n <= 0; n++) {
    if (n !== 0 && R() < 0.1) continue;                       // algún día sin registrar
    const f = clave(dia(n)), objetivo = R() < 0.25 ? 2250 : 1900, pick = (a) => a[Math.floor(R() * a.length)];
    const filas = [["desayuno", pick(desay)], ["desayuno", desay[1]], ["comida", pick(comidas)], ["cena", pick(cenas)], ["snack", pick(snacks)]];
    if (R() < 0.45) filas.push(["merienda", pick(snacks)]);
    if (n === 0) filas.splice(3);                              // hoy, a medias
    let k = 0; for (const [cm, [nombre, kcal]] of filas) await escribir("consumo", `s-${n}-${k}`, { id: `s-${n}-${k++}`, fecha: f, comida: cm, nombre, cantidad: 1, unidad: "", kcal: Math.round(kcal * (objetivo > 2000 ? 1.1 : 1)), estimado: true });
  }
  return true;
}
