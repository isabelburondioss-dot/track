// Datos del módulo Deporte: rutinas con sus ejercicios, plan por día y cargas.
// Tiendas (almacen.js v2): rutinas {id → {id, bloque, nombre, ejercicios:[{id, nombre}]}}, plan {fecha → {rutinas:[id]}}.
import { listar, escribir, borrar } from "./almacen.js";

export const BLOQUES = ["gimnasio", "calistenia"];   // los dos bloques fijos
export const nuevoId = (p) => `${p}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`;

// «YYYY-MM-DD» en hora local (clave de cada día del plan).
export const clave = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
export const deClave = (f) => { const [a, m, d] = f.split("-").map(Number); return new Date(a, m - 1, d); };

export async function rutinas(bloque) {
  const todas = (await listar("rutinas")).map(([, v]) => v).sort((a, b) => a.id.localeCompare(b.id));
  return bloque ? todas.filter((r) => r.bloque === bloque) : todas;
}
export const guardarRutina = (r) => escribir("rutinas", r.id, r);

// Al borrar una rutina también se quita de los días en que estaba planificada.
export async function borrarRutina(id) {
  await borrar("rutinas", id);
  for (const [f, v] of await listar("plan")) {
    if (!v.rutinas.includes(id)) continue;
    await asignar(f, v.rutinas.filter((x) => x !== id));
  }
}

// Plan: Map fecha → [ids de rutina]
// Plan: lo marcado día a día manda; donde no hay nada marcado, valen los días fijos de cada rutina (r.dias: 0 = lunes … 6 = domingo).
export async function plan() {
  const sale = new Map((await listar("plan")).filter(([f]) => !f.startsWith("hecho-")).map(([f, v]) => [f, v.rutinas]));
  const fijas = (await rutinas()).filter((r) => r.dias?.length);
  if (!fijas.length) return sale;
  const hoy = new Date();
  for (let i = -180; i <= 400; i++) {
    const d = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate() + i), f = clave(d);
    if (sale.has(f)) continue;
    const ids = fijas.filter((r) => r.dias.includes((d.getDay() + 6) % 7) && (!r.desde || f >= r.desde)).map((r) => r.id);
    if (ids.length) sale.set(f, ids);
  }
  return sale;
}
// Días en que se ha hecho una rutina (aviso diario «hecho»), guardados en la misma tienda con el prefijo «hecho-».
export async function hechos() { return new Map((await listar("plan")).filter(([f]) => f.startsWith("hecho-")).map(([f, v]) => [f.slice(6), v.rutinas])); }
export const fijarHechos = (f, ids) => (ids.length ? escribir("plan", `hecho-${f}`, { rutinas: ids }) : borrar("plan", `hecho-${f}`));
export async function todasCargas() { return (await listar("cargas")).map(([, v]) => v); }
// ¿Se hizo esa rutina ese día? Si se marcó «hecho» o hay algún dato de sus ejercicios.
export const rutinaHecha = (f, r, hc, cs) => !!(hc.get(f) || []).includes(r.id) || cs.some((x) => x.fecha === f && r.ejercicios.some((e) => e.id === x.ejercicio));
export const asignar = (fecha, ids) => escribir("plan", fecha, { rutinas: ids });   // vacío también se guarda: quita ese día aunque la rutina se repita

// Cargas del gimnasio (tienda «cargas»): {id, ejercicio, fecha:"YYYY-MM-DD", peso (kg), series, reps}
export const guardarCarga = (c) => escribir("cargas", c.id, c);
export const borrarCarga = (id) => borrar("cargas", id);
export async function cargas(ejercicio) {
  return (await listar("cargas")).map(([, v]) => v).filter((c) => c.ejercicio === ejercicio)
    .sort((a, b) => a.fecha.localeCompare(b.fecha) || a.id.localeCompare(b.id));
}
// Busca un ejercicio (y su rutina) por id en las rutinas de gimnasio.
export async function ejercicio(id) {
  for (const r of await rutinas()) { const e = r.ejercicios.find((x) => x.id === id); if (e) return { ...e, rutina: r.nombre, bloque: r.bloque }; }
  return null;
}

// Peso corporal (tienda «peso»): {id, fecha:"YYYY-MM-DD", peso (kg)}. Un registro por entrada; se puede corregir o eliminar.
export const guardarPeso = (r) => escribir("peso", r.id, r);
export const borrarPeso = (id) => borrar("peso", id);
export async function pesos() { return (await listar("peso")).map(([, v]) => v).sort((a, b) => a.fecha.localeCompare(b.fecha) || a.id.localeCompare(b.id)); }

// Evolución corporal (tienda «cuerpo»): fotos y medidas en cm, con fecha.
export const guardarCuerpo = (r) => escribir("cuerpo", r.id, r);
export const borrarCuerpo = (id) => borrar("cuerpo", id);
export async function cuerpo(tipo) { return (await listar("cuerpo")).map(([, v]) => v).filter((r) => r.tipo === tipo).sort((a, b) => a.fecha.localeCompare(b.fecha) || a.id.localeCompare(b.id)); }

// Texto corto de una carga. Admite las antiguas (un peso, series × reps) y las nuevas (cada serie con sus reps y sus kg).
export function resumenCarga(x, cal) {
  const n = x.series || 1, kg = x.sets || Array(n).fill(x.peso || 0), rp = x.repsSets || Array(n).fill(x.reps);
  const igK = kg.every((v) => v === kg[0]), igR = rp.every((v) => v === rp[0]);
  if (cal) {
    const r = igR ? `${n} × ${rp[0]}` : rp.join(" / "), l = kg.some((v) => v) ? ` + ${igK ? kg[0] : kg.join(" / ")} kg` : "";
    return r + l;
  }
  return `${igK ? (n > 1 ? `${n} × ${kg[0]}` : kg[0]) : kg.join(" / ")} kg · ${igR ? rp[0] : rp.join(" / ")} rep`;
}
