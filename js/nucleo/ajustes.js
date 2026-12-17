// Ajustes de la persona: se guardan en el almacén y se reparten por la app.
import { leer, escribir, limpiarTienda } from "./almacen.js";

export const PREDETERMINADOS = {
  onboardingHecho: false,
  creado: null,                 // fecha en que terminó la configuración inicial
  nombre: "",
  idioma: "es",                 // "es" | "gl"
  tema: "sistema",              // "claro" | "oscuro" | "sistema"
  animaciones: true,
  modulos: { alimentacion: true, deporte: true, fumar: true },
  deportes: { gimnasio: true, calistenia: true },   // bloques fijos; se pueden quitar, no añadir
  cuerpo: { fotos: true, medidas: true },   // fotos y medidas corporales (dentro de Deporte → Peso corporal)
  partes: {   // piezas de cada sección que se pueden apagar en Ajustes
    alim: { kcal: true, planificador: true, recetario: true, compra: true },
    dep: { calendario: true, hoy: true, peso: true },
    fum: { helecho: true, objetivo: true, ahorro: true, recuperacion: true },
  },
  objetivos: { kcal: null, margen: null, dias: [], peso: null },   // dias: 0 = lunes … 6 = domingo
  fumar: { ultimo: null, cigDia: null, cigPaq: 20, precio: null, objetivosDias: [7, 14, 30, 60, 90, 120, 180, 240, 365], intentos: [] },   // ultimo: fecha ISO; intentos: [{inicio, fin}] anteriores
  colores: {                    // paleta original; la persona puede cambiarla
    alimentacion: "#963d62",
    gimnasio: "#686d35",
    calistenia: "#92945d",
    fumar: "#b88c28",
    inicio: "#686d35",
  },
  copia: "mensual",             // recordatorio de copia: "semanal" | "mensual" | "nunca"
  ultimaCopia: null,
};

// Tiendas de datos de cada módulo (se rellenan cuando cada módulo cree las suyas).
export const TIENDAS_MODULO = { alimentacion: ["recetas", "menu", "compra", "consumo"], deporte: ["rutinas", "plan", "cargas", "peso", "cuerpo"], fumar: [] };

let actuales = structuredClone(PREDETERMINADOS);
const oyentes = new Set();

export const ajustes = () => actuales;
export const parte = (g, k) => actuales.partes?.[g]?.[k] !== false;
export const alCambiar = (fn) => { oyentes.add(fn); return () => oyentes.delete(fn); };

export async function cargarAjustes() {
  const g = (await leer("ajustes", "perfil")) || {};
  const P = structuredClone(PREDETERMINADOS);
  actuales = { ...P, ...g,
    modulos: { ...P.modulos, ...g.modulos }, deportes: { ...P.deportes, ...g.deportes },
    partes: { alim: { ...P.partes.alim, ...g.partes?.alim }, dep: { ...P.partes.dep, ...g.partes?.dep }, fum: { ...P.partes.fum, ...g.partes?.fum } },
    objetivos: { ...P.objetivos, ...g.objetivos }, fumar: { ...P.fumar, ...g.fumar },
    colores: { ...P.colores, ...g.colores } };
  return actuales;
}

export async function guardarAjustes(cambios) {
  actuales = { ...actuales, ...cambios };
  await escribir("ajustes", "perfil", actuales);
  oyentes.forEach((fn) => fn(actuales));
}

// Elimina los datos de un módulo y devuelve su configuración a cero (no toca los demás).
export async function borrarModulo(m) {
  for (const tienda of TIENDAS_MODULO[m]) await limpiarTienda(tienda);
  const P = PREDETERMINADOS, a = actuales;
  if (m === "alimentacion") await guardarAjustes({ objetivos: { ...a.objetivos, kcal: null, margen: null } });
  if (m === "deporte") await guardarAjustes({ objetivos: { ...a.objetivos, dias: [], peso: null } });
  if (m === "fumar") await guardarAjustes({ fumar: structuredClone(P.fumar) });
}
