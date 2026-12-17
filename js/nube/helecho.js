// Rama de helecho 3D de la pantalla «Dejar de fumar»: nube de puntos que crece con los días sin fumar.
//
// REPRODUCIBLE: la forma depende solo de la semilla (una por intento). Cada punto lleva el DÍA en que
// nace (`nac`). Para ver el helecho de un día cualquiera basta con mostrar los puntos con nac <= día:
// el estado de un día pasado es siempre el mismo, nunca una figura distinta.
//
// Estructura: una sola rama (fronda) con su eje curvo, foliolos a ambos lados y un brote enroscado
// en la punta de crecimiento. Los foliolos salen de abajo hacia arriba y se abren desde el eje.
import * as THREE from "three";
import { OrbitControls } from "../../lib/OrbitControls.js";
import { mulberry32 } from "./azar.js";
import { legibleSobre } from "../nucleo/tema.js";

// UNA sola rama (fronda) de helecho. Crece rápido al principio y más despacio después:
// la longitud alcanzada el día d es s(d) = (1 - exp(-d / 110)) / 0.95, completa hacia los 330 días.
const TAU = 110;
const NACE = (s) => -TAU * Math.log(1 - 0.95 * s);          // día en que el eje llega a la posición s (0..1)
export const DIAS_COMPLETO = Math.ceil(NACE(1));

// Genera todos los puntos de la rama completa. Devuelve arrays planos listos para Three.js.
export function generarHelecho(semilla) {
  const R = mulberry32(semilla);
  const P = [];   // [x, y, z, ix, iy, iz, nac, tono, tam, fin]
  const FIN = 1e9, norm = (v) => { const l = Math.hypot(...v) || 1; return v.map((x) => x / l); };
  const cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

  // Eje (raquis): casi vertical en la base, se arquea hacia un lado y gira un poco (así es tridimensional).
  // Ondulación lenta del eje (distinta en cada semilla): ningún helecho real es una curva perfecta.
  const az0 = Math.PI / 2, NS = 120, f1 = R() * 6.28, f2 = R() * 6.28, f3 = R() * 6.28;
  const eje = [[0, 0, 0]], dirs = [];
  for (let i = 1; i <= NS; i++) {
    const s = i / NS, inc = 1.42 - 0.6 * Math.pow(s, 1.7) + 0.07 * Math.sin(s * 5.3 + f1) * s,
      az = az0 + 0.55 * s * s + 0.09 * Math.sin(s * 4.1 + f2) + 0.04 * Math.sin(s * 9 + f3) * s;
    const d = [Math.cos(az) * Math.cos(inc), Math.sin(inc), Math.sin(az) * Math.cos(inc)];
    dirs.push(d);
    const q = eje[i - 1];
    eje.push([q[0] + d[0] / NS, q[1] + d[1] / NS, q[2] + d[2] / NS]);
  }
  const en = (s) => { const f = Math.min(NS - 1e-6, s * NS), i = Math.floor(f), u = f - i; return eje[i].map((v, k) => v + (eje[i + 1][k] - v) * u); };
  const dirEn = (s) => dirs[Math.min(NS - 1, Math.floor(s * NS))];

  // Eje: puntos de la línea central, con la zona más gruesa en la base.
  for (let i = 0; i < NS * 6; i++) {
    const s = (i + R()) / (NS * 6), q = en(s), g = 0.008 * (1.2 - s);   // reparto regular: el eje se lee como una línea continua
    P.push([q[0] + (R() - 0.5) * g, q[1] + (R() - 0.5) * g, q[2] + (R() - 0.5) * g, ...q.map((v) => v * 0.98), NACE(s), 0.05 + 0.1 * R(), 0.75 + 0.35 * Math.min(1, s / 0.3), FIN]);
  }

  // Pecíolo (tallo desnudo de la base) con escamas sueltas, como el del helecho macho.
  for (let i = 0; i < 40; i++) {
    const s = R() * 0.16, q = en(s);
    P.push([q[0] + (R() - 0.5) * 0.02, q[1] + (R() - 0.5) * 0.02, q[2] + (R() - 0.5) * 0.02, ...q.map((v) => v * 0.98), NACE(s), 0.1 + 0.3 * R(), 0.8, FIN]);
  }

  // Pinnas como en un helecho real (referencia: Dryopteris / helecho macho, bipinnado): cada pinna es una hoja larga y estrecha
  // con una nervadura central curvada hacia la punta de la fronda y lóbulos (pinnulas) en forma de dientes inclinados hacia delante.
  // Nada es simétrico: los lados no se corresponden, cada pinna tiene su longitud, su inclinación y su curvatura, y se solapan un poco.
  // Contorno general lanceolado y estrecho: pecíolo desnudo en la base, pinnas cortas, las más largas hacia el primer tercio y
  // cada vez menores hasta la punta.
  const PARES = 19, S0 = 0.12;          // un helecho macho real tiene 20-35 pinnas por lado
  const fase = { "-1": R() * 6.28, "1": R() * 6.28 };                                // cada lado tiene su propio ritmo de crecimiento
  const sesgo = { "-1": 0.85 + 0.3 * R(), "1": 0.85 + 0.3 * R() };                    // y un lado es algo más largo que el otro
  for (const sg of [-1, 1]) for (let i = 0; i < PARES; i++) {
    if (R() < 0.04) continue;                                                        // alguna pinna falta (rota o mal crecida)
    const s = Math.min(0.985, S0 + (0.985 - S0) * ((i + (sg > 0 ? 0.2 : 0.7) + (R() - 0.5) * 0.45) / PARES)), base = en(s), d = dirEn(s), t0 = NACE(s);
    const n = norm(cruz(cruz(d, [0, 1, 0]), d)), lado = norm(cruz(d, n));        // n: normal del plano de la fronda; lado: hacia un costado
    // Contorno lanceolado real: las pinnas basales miden la mitad de las centrales, el máximo cae hacia el 38 % de la fronda
    // y desde ahí se acortan poco a poco hasta la punta.
    const x = (s - S0) / (1 - S0);
    const perfil = x < 0.38 ? 0.45 + 0.55 * Math.sin(0.5 * Math.PI * x / 0.38) : Math.pow(Math.cos(0.5 * Math.PI * (x - 0.38) / 0.62), 1.4);
    const largo = (0.02 + 0.15 * perfil) * sesgo[sg] * (1 + 0.18 * Math.sin(s * 3.4 + fase[sg])) * (0.78 + 0.44 * R());
    const a0 = 0.02 + 0.25 * Math.pow(s, 1.2) + (R() - 0.5) * 0.1;                                    // inclinación inicial hacia delante (rad): casi recta en la base
    const curva = 0.25 + 0.2 * R(), caida = 0.03 + 0.04 * R(), giro = (R() - 0.5) * 0.08;
    const b0 = norm([lado[0] * sg * Math.cos(a0) + d[0] * Math.sin(a0), lado[1] * sg * Math.cos(a0) + d[1] * Math.sin(a0), lado[2] * sg * Math.cos(a0) + d[2] * Math.sin(a0)]);
    // Cada pinna se dibuja como en las láminas botánicas: una nervadura central y, a ambos lados, FILAS de pinnulas (lóbulos)
    // casi enfrentadas, inclinadas hacia la punta, cada una con su propia nervadura. Así la pinna se lee como una lámina dentada
    // y no como un manojo de puntos; entre pinnas queda un hueco, como en la fronda real.
    const NL = Math.max(10, Math.round(10 + 10 * perfil));                              // número de pinnulas por lado
    let pos = base.slice();
    for (let j = 0; j < NL; j++) {
      const u = (j + 0.5) / NL, f = Math.min(1, Math.pow(u, 1.4) * curva);
      const T = norm([b0[0] * (1 - f) + d[0] * f - n[0] * (caida * u + giro * u * u), b0[1] * (1 - f) + d[1] * f - n[1] * (caida * u + giro * u * u), b0[2] * (1 - f) + d[2] * f - n[2] * (caida * u + giro * u * u)]);
      const V = norm(cruz(n, T)), nac = t0 + u * 6, paso = largo / NL;
      // dos puntos de nervadura por pinnula: la línea central queda continua
      for (const m of [0, 0.33, 0.66]) P.push([pos[0] + T[0] * paso * m, pos[1] + T[1] * paso * m, pos[2] + T[2] * paso * m, base[0], base[1], base[2], nac, 0.6 + 0.15 * R(), 1.0, FIN]);
      pos = [pos[0] + T[0] * paso, pos[1] + T[1] * paso, pos[2] + T[2] * paso];
      // largo de la pinnula: lanceolada, la mayor hacia el primer tercio de la pinna y muy corta en la punta
      const wl = largo * 0.115 * Math.pow(Math.sin(Math.PI * Math.min(1, 0.06 + 0.9 * Math.pow(u, 0.8))), 0.6) * (0.75 + 0.4 * R());
      for (const lado2 of [-1, 1]) {
        const la = 1.15 - 0.35 * u + 0.18 * (R() - 0.5), c = Math.cos(la), sn = Math.sin(la);   // inclinadas hacia delante, más cerradas hacia la punta
        const off = (lado2 > 0 ? 0.35 : 0) * paso * (0.6 + 0.8 * R());                          // los lados no coinciden del todo
        const L = norm([T[0] * c + V[0] * lado2 * sn, T[1] * c + V[1] * lado2 * sn, T[2] * c + V[2] * lado2 * sn]);
        for (const k of [0.14, 0.28, 0.42, 0.57, 0.71, 0.86, 1]) {
          const kk = wl * k, gancho = wl * 0.35 * k * k, baja = wl * 0.18 * k;                   // la pinnula se curva hacia delante y cuelga un poco
          P.push([pos[0] + L[0] * kk + T[0] * (gancho + off) - n[0] * baja, pos[1] + L[1] * kk + T[1] * (gancho + off) - n[1] * baja, pos[2] + L[2] * kk + T[2] * (gancho + off) - n[2] * baja,
            base[0], base[1], base[2], nac, 0.2 + 0.4 * k + 0.1 * R(), 0.85 + 0.2 * R(), FIN]);
        }
      }
    }
  }

  // Brote enroscado (báculo) en la punta de crecimiento: una espiral pequeña que acompaña al eje mientras
  // crece y desaparece cuando el eje avanza. En el último estado se queda en la punta.
  const ETAPAS = 70;
  for (let j = 0; j <= ETAPAS; j++) {
    const s = j / ETAPAS, q = en(s), d = dirEn(s), n = norm(cruz(cruz(d, [0, 1, 0]), d));
    const dia = NACE(s), fin = j === ETAPAS ? FIN : NACE((j + 1) / ETAPAS) + 0.6, rho = 0.045 * (1.1 - 0.4 * s);
    for (let k = 0; k < 40; k++) {
      const th = (k / 39) * 3 * Math.PI, r = rho * Math.pow(1 - th / (3.5 * Math.PI), 1.3), f = r * Math.sin(th), h = r * (1 - Math.cos(th));
      const x = q[0] + d[0] * f - n[0] * h, y = q[1] + d[1] * f - n[1] * h, z = q[2] + d[2] * f - n[2] * h;
      P.push([x + (R() - 0.5) * 0.003, y + (R() - 0.5) * 0.003, z + (R() - 0.5) * 0.003, q[0], q[1], q[2], dia, 0.1 + 0.15 * R(), 1.1 - 0.5 * k / 39, fin]);
    }
  }

  // Endereza la fronda: gira todo el conjunto alrededor del eje X para que su dirección principal quede vertical y el limbo
  // mire hacia la cámara inicial (así no se ve acortado por el arqueo). Es un giro fijo por semilla, no cambia la forma.
  {
    let my = 0, mz = 0;
    for (const q of P) { my += q[1]; mz += q[2]; }
    my /= P.length; mz /= P.length;
    let cyy = 0, czz = 0, cyz = 0;
    for (const q of P) { const y = q[1] - my, z = q[2] - mz; cyy += y * y; czz += z * z; cyz += y * z; }
    const fi = -0.5 * Math.atan2(2 * cyz, cyy - czz), co = Math.cos(fi), si = Math.sin(fi);
    for (const q of P) for (const k of [1, 4]) { const y = q[k], z = q[k + 1]; q[k] = y * co - z * si; q[k + 1] = y * si + z * co; }
  }

  // Encaja en la caja de la cámara (radio ~1, altura ~2) y centra la rama en horizontal y vertical.
  let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity, minY = Infinity, maxY = -Infinity;
  for (const q of P) { minX = Math.min(minX, q[0]); maxX = Math.max(maxX, q[0]); minZ = Math.min(minZ, q[2]); maxZ = Math.max(maxZ, q[2]); minY = Math.min(minY, q[1]); maxY = Math.max(maxY, q[1]); }
  const cx = (minX + maxX) / 2, cz = (minZ + maxZ) / 2, cy = (minY + maxY) / 2;
  let maxR = 0;
  for (const q of P) maxR = Math.max(maxR, Math.hypot(q[0] - cx, q[2] - cz));
  const e = Math.min(0.9 / maxR, 1.75 / (maxY - minY));
  const n = P.length, pos = new Float32Array(n * 3), ini = new Float32Array(n * 3);
  const nac = new Float32Array(n), tono = new Float32Array(n), tam = new Float32Array(n), fin = new Float32Array(n);
  P.forEach((q, i) => {
    pos.set([(q[0] - cx) * e, (q[1] - cy) * e, (q[2] - cz) * e], i * 3);
    ini.set([(q[3] - cx) * e, (q[4] - cy) * e, (q[5] - cz) * e], i * 3);
    nac[i] = q[6]; tono[i] = Math.min(1, q[7]); tam[i] = q[8]; fin[i] = q[9];
  });
  return { n, pos, ini, nac, tono, tam, fin };
}

const VERTICES = /* glsl */ `
  attribute vec3 inicio;
  attribute float nac, tono, tam, fin;
  uniform float uDia, uTam, uPR, uCerca, uLejos, uSombra, uViento, uT;
  uniform vec3 uC0, uC1, uC2;
  varying float vA;
  varying vec3 vColor;
  // Viento: el eje se mece más cuanto más alto (cuadrático) y las puntas de las pinnas vibran un poco más, cada pinna a su ritmo.
  vec3 viento(vec3 p, vec3 base) {
    float h = clamp((p.y + 0.9) / 1.8, 0.0, 1.0), h2 = h * h;
    float rafaga = 0.65 + 0.35 * sin(uT * 0.37 + 1.3);
    vec3 d = vec3(sin(uT * 0.9 + h * 1.6) * 0.03 + sin(uT * 1.7 + h * 3.0) * 0.012,
                  0.0,
                  sin(uT * 0.7 + h * 1.2 + 1.0) * 0.03);
    vec3 v = d * h2 * rafaga;
    float lejos = length(p - base);                       // distancia al eje: las puntas se mueven más
    v += vec3(sin(uT * 2.3 + base.y * 7.0), sin(uT * 1.9 + base.y * 5.0 + 2.0) * 0.5, sin(uT * 2.1 + base.y * 6.0 + 4.0)) * 0.03 * lejos * (0.3 + h) * rafaga;
    return p + v * uViento;
  }
  void main() {
    // cada punto aparece en su día y se desplaza desde el eje hasta su sitio; los del brote se desvanecen al seguir creciendo
    float t = clamp((uDia - nac) / 2.0, 0.0, 1.0);
    float e = 1.0 - pow(1.0 - t, 3.0);
    float vivo = 1.0 - clamp(uDia - fin + 1.0, 0.0, 1.0);
    vec3 p = viento(mix(inicio, position, e), inicio);
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    float lejos = smoothstep(uCerca, uLejos, -mv.z);
    vA = (0.95 + 0.05 * tono) * mix(1.0, 0.35, lejos) * e * vivo;
    gl_PointSize = (t <= 0.0 || vivo <= 0.0) ? 0.0 : max(0.9 * uPR, tam * uTam * (0.5 + 0.5 * e) * uPR * sqrt(6.0 / -mv.z));
    // sombra del helecho completo: los puntos que aún no han nacido se insinúan muy tenues en su sitio final
    if (t <= 0.0 && fin > 1000.0 && uSombra > 0.0) {
      vec4 mv2 = modelViewMatrix * vec4(viento(position, inicio), 1.0);
      gl_Position = projectionMatrix * mv2;
      vA = 0.26 * uSombra;
      gl_PointSize = max(0.8, 0.5 * uPR);
    }
    vColor = tono < 0.5 ? mix(uC0, uC1, tono * 2.0) : mix(uC1, uC2, (tono - 0.5) * 2.0);
  }`;
const FRAGMENTOS = /* glsl */ `
  varying float vA; varying vec3 vColor;
  void main() { vec2 c = gl_PointCoord - 0.5; if (dot(c, c) > 0.25) discard; gl_FragColor = vec4(vColor, vA); }`;

const aRGB = (hex) => { const n = parseInt(hex.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
const aHex = (rgb) => "#" + rgb.map((v) => Math.round(v).toString(16).padStart(2, "0")).join("");
const mezcla = (a, b, p) => { const A = aRGB(a), B = aRGB(b); return aHex(A.map((v, i) => v + (B[i] - v) * p)); };
const vec = (hex) => new THREE.Vector3(...aRGB(hex).map((v) => v / 255));

export class Helecho {
  // contenedor: donde va el canvas. opciones: { semilla, dia (inicial), reducido }
  constructor(contenedor, { semilla = 1, dia = 0, reducido = false } = {}) {
    this.reducido = reducido;
    // Para ver el helecho entero: abrir la app con ?completo en la dirección (http://localhost:5175/?completo#/fumar).
    this.completo = new URLSearchParams(location.search).has("completo");
    if (this.completo) dia = DIAS_COMPLETO + 30;
    this.dia = dia;
    this.visible = true;
    this.raf = 0;
    this.anim = null;

    this.canvas = document.createElement("canvas");
    this.canvas.setAttribute("role", "img");
    this.canvas.setAttribute("aria-label", "Helecho tridimensional que crece con los días sin fumar");
    contenedor.appendChild(this.canvas);
    this.renderer = new THREE.WebGLRenderer({ canvas: this.canvas, antialias: true, alpha: true });
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    this.escena = new THREE.Scene();
    this.camara = new THREE.PerspectiveCamera(30, 1, 0.1, 40);
    this.camara.position.set(Math.sin(0.35) * 6, 0.7, Math.cos(0.35) * 6);   // casi de frente: el limbo se ve de cara y al girar aparece el volumen

    this.controles = new OrbitControls(this.camara, this.canvas);
    Object.assign(this.controles, { enableDamping: true, dampingFactor: 0.07, enablePan: false, enableZoom: false, zoomSpeed: 0.8, panSpeed: 0.8,
      rotateSpeed: 0.7, minPolarAngle: 0, maxPolarAngle: Math.PI,   // libre: girar, acercar (pellizco o rueda) y mover (dos dedos o botón derecho)
      autoRotate: !reducido, autoRotateSpeed: 0.6 });
    // El helecho gira solo; la persona no lo toca (así no choca con el desplazamiento de la página).
    this.controles.enabled = false; this.canvas.style.pointerEvents = "none"; this.canvas.style.touchAction = "auto";
    this.controles.addEventListener("change", () => { if (this.reducido) this.pedir(); });

    const d = generarHelecho(semilla);
    this.material = new THREE.ShaderMaterial({
      vertexShader: VERTICES, fragmentShader: FRAGMENTOS, transparent: true, depthWrite: false,
      uniforms: { uDia: { value: dia }, uTam: { value: 0.45 }, uPR: { value: this.renderer.getPixelRatio() },
        uSombra: { value: 1 }, uViento: { value: reducido ? 0 : 1 }, uT: { value: 0 }, uCerca: { value: 4 }, uLejos: { value: 8 }, uC0: { value: new THREE.Vector3() }, uC1: { value: new THREE.Vector3() }, uC2: { value: new THREE.Vector3() } },
    });
    this.geometria = new THREE.BufferGeometry();
    this.geometria.setAttribute("position", new THREE.BufferAttribute(d.pos, 3));
    for (const [nombre, valores, n] of [["inicio", d.ini, 3], ["nac", d.nac, 1], ["tono", d.tono, 1], ["tam", d.tam, 1], ["fin", d.fin, 1]])
      this.geometria.setAttribute(nombre, new THREE.BufferAttribute(valores, n));
    this.puntos = new THREE.Points(this.geometria, this.material);
    this.puntos.frustumCulled = false;
    this.escena.add(this.puntos);

    this.colores();
    this.ro = new ResizeObserver(() => this.ajustar());
    this.ro.observe(this.canvas);
    this.io = new IntersectionObserver(([e]) => { this.visible = e.isIntersecting; if (this.visible) this.pedir(); });
    this.io.observe(this.canvas);
    this.alVisibilidad = () => { if (!document.hidden) this.pedir(); };
    document.addEventListener("visibilitychange", this.alVisibilidad);
    this.pedir();
  }

  // Color del módulo (mostaza por defecto, ya legible sobre el fondo): profundo → color → claro.
  colores() {
    const css = getComputedStyle(document.documentElement);
    const base = css.getPropertyValue("--c-fumar").trim() || "#b88c28";
    const papel = css.getPropertyValue("--papel").trim() || "#fdfdfb", tinta = css.getPropertyValue("--tinta").trim() || "#161614";
    const U = this.material.uniforms;
    U.uC0.value = vec(mezcla(base, tinta, 0.45));
    U.uC1.value = vec(base);
    U.uC2.value = vec(legibleSobre(mezcla(base, papel, 0.35), papel, 2.4));
    this.pedir();
  }

  ajustar() {
    const { clientWidth: w, clientHeight: h } = this.canvas;
    if (!w || !h) return;
    this.renderer.setSize(w, h, false);
    this.camara.aspect = w / h;
    const t = Math.tan((this.camara.fov * Math.PI) / 360);
    let dist = Math.max(1.05 / (t * this.camara.aspect), 1.1 / t);
    dist *= 0.8;   // más cerca: la fronda ocupa más pantalla
    this.camara.position.setLength(dist);
    this.controles.minDistance = dist * 0.3; this.controles.maxDistance = dist * 1.6;
    this.controles.saveState();
    this.camara.updateProjectionMatrix();
    this.material.uniforms.uCerca.value = dist - 0.3;
    this.material.uniforms.uLejos.value = dist + 3;
    this.pedir();
  }

  // Muestra el helecho tal como era en ese día (con decimales: crece de forma continua).
  ponerDia(d) { if (this.completo) d = DIAS_COMPLETO + 30; this.anim = null; this.dia = d; this.material.uniforms.uDia.value = d; this.pedir(); }

  // Animación completa de su construcción: del día 0 al día indicado en `segundos`.
  reproducir(hasta, segundos = 9, alCambiar) {
    if (this.reducido) { this.ponerDia(hasta); alCambiar?.(hasta); return; }
    this.anim = { hasta, ini: performance.now(), dur: segundos * 1000, alCambiar };
    this.pedir();
  }

  pedir() { if (!this.raf && this.visible && !document.hidden) this.raf = requestAnimationFrame(() => this.dibujar()); }

  dibujar() {
    this.raf = 0;
    let sigue = this.controles.update();
    if (this.anim) {
      const a = this.anim, t = Math.min(1, (performance.now() - a.ini) / a.dur), e = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      this.dia = a.hasta * e;
      this.material.uniforms.uDia.value = this.dia;
      a.alCambiar?.(this.dia);
      if (t >= 1) this.anim = null; else sigue = true;
    }
    this.material.uniforms.uT.value = performance.now() / 1000;   // reloj del viento
    this.renderer.render(this.escena, this.camara);
    if ((sigue || this.controles.autoRotate || !this.reducido) && this.canvas.isConnected) this.pedir();
  }

  destruir() {
    cancelAnimationFrame(this.raf);
    clearTimeout(this.reanuda);
    this.ro.disconnect(); this.io.disconnect();
    document.removeEventListener("visibilitychange", this.alVisibilidad);
    this.controles.dispose();
    this.geometria.dispose(); this.material.dispose(); this.renderer.dispose();
    this.canvas.remove();
  }
}
