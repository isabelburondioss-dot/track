// Almacén de datos de Track: IndexedDB en el propio dispositivo.
// Sin servidor ni cuentas: cada persona tiene sus datos, solo en su móvil.
//
// Versiones: cuando cambie la forma de los datos, se sube VERSION y se añade
// una función en MIGRACIONES. Antes de migrar se hará copia automática (fase 2).

const NOMBRE = "track";
const VERSION = 6;

const MIGRACIONES = {
  // v1: tienda de ajustes (clave -> valor). Los módulos añadirán las suyas en versiones siguientes.
  1: (db) => { db.createObjectStore("ajustes"); },
  // v2: deporte. rutinas (id → rutina con sus ejercicios), plan (fecha → rutinas de ese día), cargas (id → registro de peso).
  2: (db) => { db.createObjectStore("rutinas"); db.createObjectStore("plan"); db.createObjectStore("cargas"); },
  // v3: peso corporal (id → {id, fecha, peso}).
  3: (db) => { db.createObjectStore("peso"); },
  // v4: alimentación. recetas (id → receta), menu (fecha → [{receta, raciones}]), compra (id manual → producto; «m|…» → marca de comprado de un producto de la planificación).
  4: (db) => { db.createObjectStore("recetas"); db.createObjectStore("menu"); db.createObjectStore("compra"); },
  // v5: registro calórico (id → {id, fecha, comida, nombre, cantidad, unidad, kcal, plan?}).
  5: (db) => { db.createObjectStore("consumo"); },
  // v6: evolución corporal. cuerpo (id → {id, fecha, tipo:"foto", foto} | {id, fecha, tipo:"medida", zona, cm}).
  6: (db) => { db.createObjectStore("cuerpo"); },
};

let apertura = null;

// Antes de migrar a una versión nueva se guarda una copia de todo en localStorage (por si algo falla).
async function copiaPrevia() {
  try {
    const actual = await new Promise((ok) => {
      const p = indexedDB.open(NOMBRE);
      p.onupgradeneeded = () => p.transaction.abort();   // la base no existía: no hay nada que copiar
      p.onsuccess = () => ok(p.result);
      p.onerror = () => ok(null);
    });
    if (!actual) return;
    if (actual.version < VERSION && actual.version > 0) localStorage.setItem("track-copia-previa", JSON.stringify(await volcar(actual)));
    actual.close();
  } catch { /* la copia es un extra: nunca debe impedir abrir la app */ }
}

export function abrir() {
  if (apertura) return apertura;
  apertura = copiaPrevia().then(() => new Promise((resolver, rechazar) => {
    const peticion = indexedDB.open(NOMBRE, VERSION);
    peticion.onupgradeneeded = (e) => {
      const db = peticion.result;
      for (let v = e.oldVersion + 1; v <= e.newVersion; v++) MIGRACIONES[v](db, peticion.transaction);
    };
    peticion.onsuccess = () => resolver(peticion.result);
    peticion.onerror = () => rechazar(peticion.error);
  }));
  return apertura;
}

// Convierte una petición de IndexedDB en promesa.
const prometer = (p) => new Promise((ok, ko) => { p.onsuccess = () => ok(p.result); p.onerror = () => ko(p.error); });

async function tienda(nombre, modo = "readonly") {
  const db = await abrir();
  return db.transaction(nombre, modo).objectStore(nombre);
}

export async function leer(nombre, clave) { return prometer((await tienda(nombre)).get(clave)); }
export async function escribir(nombre, clave, valor) { return prometer((await tienda(nombre, "readwrite")).put(valor, clave)); }
export async function borrar(nombre, clave) { return prometer((await tienda(nombre, "readwrite")).delete(clave)); }

// Todas las entradas de una tienda: [[clave, valor], …]
export async function listar(nombre) {
  const t = await tienda(nombre);
  const [claves, valores] = await Promise.all([prometer(t.getAllKeys()), prometer(t.getAll())]);
  return claves.map((c, i) => [c, valores[i]]);
}

export async function limpiarTienda(nombre) { return prometer((await tienda(nombre, "readwrite")).clear()); }

// Elimina TODOS los datos de la persona en este dispositivo.
export async function borrarBaseDeDatos() {
  (await abrir()).close();
  apertura = null;
  return new Promise((ok, ko) => { const p = indexedDB.deleteDatabase(NOMBRE); p.onsuccess = ok; p.onerror = () => ko(p.error); p.onblocked = ok; });
}

// Pide al navegador que no borre los datos si falta espacio o pasan días sin abrir la app.
export async function pedirPersistencia() {
  if (!navigator.storage?.persist) return false;
  return (await navigator.storage.persisted()) || navigator.storage.persist();
}

// Copia de seguridad: todo el contenido en un objeto (se guardará como JSON).
export async function exportarTodo() { return volcar(await abrir()); }

async function volcar(db) {
  const salida = { app: "track", version: db.version, fecha: new Date().toISOString(), tiendas: {} };
  for (const nombre of db.objectStoreNames) {
    const t = db.transaction(nombre).objectStore(nombre);
    const [claves, valores] = await Promise.all([prometer(t.getAllKeys()), prometer(t.getAll())]);
    salida.tiendas[nombre] = claves.map((c, i) => [c, valores[i]]);
  }
  return salida;
}

// Restaurar: sustituye el contenido de las tiendas que existan en la copia.
export async function importarTodo(copia) {
  if (copia?.app !== "track") throw new Error("Archivo no válido");
  const db = await abrir();
  const nombres = Object.keys(copia.tiendas).filter((n) => db.objectStoreNames.contains(n));
  const tx = db.transaction(nombres, "readwrite");
  for (const n of nombres) {
    const t = tx.objectStore(n);
    t.clear();
    for (const [clave, valor] of copia.tiendas[n]) t.put(valor, clave);
  }
  return new Promise((ok, ko) => { tx.oncomplete = ok; tx.onerror = () => ko(tx.error); });
}
