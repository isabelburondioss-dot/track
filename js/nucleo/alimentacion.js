// Datos de Alimentación. Tiendas (almacen.js v4):
//  recetas {id → {id, nombre, foto?, raciones, kcal, ingredientes:[{cantidad, unidad, nombre}], instrucciones}}
//  menu    {fecha → [{receta, raciones}]}   (comida de mediodía de cada día)
//  compra  {id → producto manual} y marcas «m|semana|nombre|unidad» → true (producto de la planificación ya comprado)
import { listar, escribir, borrar } from "./almacen.js";
import { nuevoId, clave, deClave } from "./deporte.js";
export { nuevoId, clave, deClave };

export const lunes = (d) => { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return x; };
export const sumarDias = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);

export const recetas = async () => (await listar("recetas")).map(([, v]) => v).sort((a, b) => a.nombre.localeCompare(b.nombre, "es"));
export const guardarReceta = (r) => escribir("recetas", r.id, r);
export async function borrarReceta(id) {            // también se quita de los días en que estaba planificada
  await borrar("recetas", id);
  for (const [f, v] of await listar("menu")) { const n = v.filter((x) => x.receta !== id); if (n.length !== v.length) await fijarMenu(f, n); }
}
export const menu = async () => new Map(await listar("menu"));
export const fijarMenu = (fecha, items) => (items.length ? escribir("menu", fecha, items) : borrar("menu", fecha));

// Lista automática de la semana que empieza en `lun` (Date): suma ingredientes iguales (mismo nombre y unidad) y escala por raciones.
export async function listaAuto(lun) {
  const [rs, mn] = [await recetas(), await menu()], por = new Map(rs.map((r) => [r.id, r])), acc = new Map();
  for (let i = 0; i < 7; i++) for (const it of mn.get(clave(sumarDias(lun, i))) || []) {
    const r = por.get(it.receta); if (!r) continue;
    const f = it.raciones / (r.raciones || 1);
    for (const g of r.ingredientes) {
      const nombre = g.nombre.trim(); if (!nombre) continue;
      const base = nombre.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\s+(crudo|cruda|crudos|cocido|cocida|fresco|fresca)$/, "").replace(/(es|s)$/, ""), un = (g.unidad || "").trim().toLowerCase().replace(/(es|s)$/, ""), k = `${base}|${un}`, a = acc.get(k) || { nombre, unidad: (g.unidad || "").trim(), cantidad: 0, tiene: false };
      if (g.cantidad != null) { a.cantidad += g.cantidad * f; a.tiene = true; }
      acc.set(k, a);
    }
  }
  return [...acc].map(([k, a]) => ({ key: `m|${clave(lun)}|${k}`, ...a, cantidad: a.tiene ? (a.cantidad >= 10 ? Math.round(a.cantidad) : Math.round(a.cantidad * 10) / 10) : null }))
    .sort((a, b) => a.nombre.localeCompare(b.nombre, "es"));
}
export const compra = async () => (await listar("compra")).filter(([k]) => !k.startsWith("m|")).map(([, v]) => v);
export const marcas = async () => new Set((await listar("compra")).filter(([k, v]) => k.startsWith("m|") && v).map(([k]) => k));
export const guardarProducto = (p) => escribir("compra", p.id, p);
export const borrarProducto = (id) => borrar("compra", id);
export const marcarAuto = (key, on) => (on ? escribir("compra", key, true) : borrar("compra", key));

// Registro calórico (tienda «consumo»): una entrada por alimento consumido. Las recetas planificadas solo cuentan cuando se confirman («plan»: fecha|receta).
export const COMIDAS = ["desayuno", "comida", "merienda", "cena", "snack"];
export const guardarConsumo = (e) => escribir("consumo", e.id, e);
// Quitar de la lista de hoy una receta que venía del planificador también la quita del planificador.
export async function borrarConsumo(id) {
  const e = (await listar("consumo")).map(([, v]) => v).find((x) => x.id === id);
  await borrar("consumo", id);
  if (e?.plan) { const [f, rid] = e.plan.split("|"), its = (await listar("menu")).find(([k]) => k === f)?.[1] || [], i = its.findIndex((x) => x.receta === rid); if (i >= 0) await fijarMenu(f, its.filter((_, j) => j !== i)); }
}
// Lo planificado para hoy cuenta como comido: cada receta del menú de hoy se apunta sola en el registro.
// Si luego se quita del planificador (o cambian las raciones), el registro se ajusta.
async function sincronizarMenu() {
  const hoy = clave(new Date()), its = (await listar("menu")).find(([k]) => k === hoy)?.[1] || [];
  const [rs, cs] = [await recetas(), (await listar("consumo")).map(([, v]) => v)];
  const claves = new Set();
  for (const it of its) {
    const r = rs.find((x) => x.id === it.receta); if (!r?.kcal) continue;
    const plan = `${hoy}|${it.receta}`, kcal = Math.round(r.kcal * it.raciones), ex = cs.find((x) => x.plan === plan);
    claves.add(plan);
    if (!ex) await guardarConsumo({ id: nuevoId("cs"), fecha: hoy, comida: it.momento || "comida", nombre: r.nombre, cantidad: it.raciones, unidad: it.raciones === 1 ? "ración" : "raciones", kcal, estimado: !r.kcalExacta, plan, auto: true });
    else if (ex.auto && ex.kcal !== kcal) await guardarConsumo({ ...ex, kcal, cantidad: it.raciones });
  }
  for (const e of cs) if (e.auto && e.fecha === hoy && !claves.has(e.plan)) await borrar("consumo", e.id);
}
export async function consumos(desde, hasta) {            // claves «YYYY-MM-DD», ambas incluidas
  await sincronizarMenu();
  return (await listar("consumo")).map(([, v]) => v).filter((e) => (!desde || e.fecha >= desde) && (!hasta || e.fecha <= hasta));
}
