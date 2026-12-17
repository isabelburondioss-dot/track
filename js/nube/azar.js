// Azar repetible: con la misma semilla siempre salen los mismos números.
// (Mismo método que el generador de la montaña del Centro.)

export function mulberry32(semilla) {
  let a = semilla >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Convierte un texto en una semilla.
export function huella(texto) {
  let h = 2166136261;
  for (const c of texto) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return h >>> 0;
}

// Número «gaussiano» (la mayoría cerca de 0): sirve para repartir puntos sobre una esfera.
export function gauss(r) { return Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r()); }

// Ruido 3D suave y repetible, valores entre -1 y 1: da forma orgánica a las piedras.
const celda = (i, j, k) => {
  let n = Math.imul(i, 374761393) ^ Math.imul(j, 668265263) ^ Math.imul(k, 1274126177);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return (((n ^ (n >>> 16)) >>> 0) / 4294967296) * 2 - 1;
};
const suave = (t) => t * t * (3 - 2 * t);
export function ruido3(x, y, z) {
  const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z);
  const u = suave(x - i), v = suave(y - j), w = suave(z - k);
  const l = (a, b) => a + (b - a);
  const mez = (a, b, t) => a + (b - a) * t;
  return mez(
    mez(mez(celda(i, j, k), celda(i + 1, j, k), u), mez(celda(i, j + 1, k), celda(i + 1, j + 1, k), u), v),
    mez(mez(celda(i, j, k + 1), celda(i + 1, j, k + 1), u), mez(celda(i, j + 1, k + 1), celda(i + 1, j + 1, k + 1), u), v), w);
}
