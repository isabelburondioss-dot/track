import { EXTRA } from "./alimentos-extra.js";
import { BEDCA } from "./alimentos-bedca.js";
import { USDA } from "./alimentos-usda.js";
// Tabla local de alimentos (sin IA ni conexión). Valores medios aproximados por 100 g (o 100 ml) de producto comestible,
// redondeados, a partir de composiciones de alimentos de uso común; son ESTIMACIONES y por eso la app las marca así y deja editarlas.
// Formato por línea: nombre ; sinónimos separados por coma | kcal por 100 g | gramos de una unidad | nombre de la unidad
const TABLA = `
Pan blanco;pan de barra,barra de pan|265|40|trozo
Pan de molde;pan bimbo|265|30|rebanada
Pan integral|250|30|rebanada
Tostada;pan tostado|290|20|tostada
Cereales de desayuno;copos de maíz,corn flakes|375|30|bol
Copos de avena;avena|370|40|cucharada grande
Galletas María;galleta|440|6|galleta
Croissant|400|60|unidad
Magdalena|420|40|unidad
Bizcocho|360|60|trozo
Donut|430|60|unidad
Leche entera|65|200|vaso
Leche semidesnatada|47|200|vaso
Leche desnatada|35|200|vaso
Bebida de avena|45|200|vaso
Bebida de soja|40|200|vaso
Yogur natural|60|125|yogur
Yogur desnatado|40|125|yogur
Yogur con sabor;yogur de sabores,yogur azucarado|95|125|yogur
Yogur griego|110|125|yogur
Queso fresco|100|60|porción
Queso curado;queso manchego|400|30|porción
Queso en lonchas|300|20|loncha
Queso mozzarella|280|125|bola
Requesón;queso cottage|98|100|ración
Mantequilla|740|10|cucharada
Nata para cocinar|345|15|cucharada
Huevo;huevo cocido,huevo duro,huevo frito|143|60|huevo
Clara de huevo|52|33|clara
Pechuga de pollo;pollo a la plancha|165|150|filete
Muslo de pollo|200|120|muslo
Filete de ternera;ternera|190|150|filete
Lomo de cerdo;cerdo|200|150|filete
Hamburguesa de carne|250|120|hamburguesa
Jamón serrano|240|15|loncha
Jamón cocido;york|110|20|loncha
Fiambre de pavo;pavo|105|20|loncha
Chorizo|450|20|rodaja
Salchicha|300|50|salchicha
Bacon;panceta|420|10|loncha
Salmón|208|150|filete
Atún en aceite;atún de lata|190|60|lata
Atún al natural|110|60|lata
Merluza|90|150|filete
Bacalao|82|150|filete
Gambas;langostinos|100|100|ración
Sardinas|210|50|sardina
Calamares|90|150|ración
Lentejas cocidas|115|200|plato
Garbanzos cocidos|140|200|plato
Alubias cocidas;judías blancas|105|200|plato
Lentejas secas|340|80|ración
Garbanzos secos|360|80|ración
Hummus|230|30|cucharada
Tofu|120|100|ración
Arroz cocido|130|180|plato
Arroz crudo|355|70|ración
Pasta cocida;espaguetis,macarrones,fideos|150|200|plato
Pasta cruda;pasta seca,macarrones crudos,espaguetis crudos,fideos crudos,macarrones en seco|355|80|ración
Cuscús cocido|112|180|plato
Quinoa cocida|120|180|plato
Patata cocida|85|170|patata
Patata frita;patatas fritas caseras|310|150|ración
Patatas fritas de bolsa|540|30|bolsa pequeña
Patata cruda|77|170|patata
Boniato|90|200|unidad
Tomate|18|120|tomate
Lechuga|15|50|plato
Ensalada mixta sin aliño|25|150|plato
Zanahoria|41|80|zanahoria
Cebolla|40|110|cebolla
Pimiento|25|150|pimiento
Calabacín|17|200|calabacín
Berenjena|25|250|berenjena
Brócoli|34|150|ración
Coliflor|25|150|ración
Espinacas|23|100|ración
Judías verdes|31|150|ración
Pepino|15|200|pepino
Champiñones;setas|22|100|ración
Ajo|149|3|diente
Maíz dulce|86|100|ración
Guisantes|81|100|ración
Aguacate|160|150|aguacate
Aceitunas|145|5|aceituna
Espárragos|20|100|ración
Calabaza|26|150|ración
Puerro|31|100|unidad
Manzana|52|180|manzana
Plátano;banana|90|120|plátano
Naranja|47|180|naranja
Mandarina|44|80|mandarina
Pera|57|170|pera
Uvas|69|100|racimo pequeño
Fresas|32|100|ración
Melón|34|200|rodaja
Sandía|30|250|rodaja
Kiwi|61|75|kiwi
Piña|50|100|rodaja
Melocotón|39|150|melocotón
Cerezas|63|100|ración
Mango|60|200|mango
Almendras|580|30|puñado
Nueces|650|30|puñado
Cacahuetes|590|30|puñado
Pistachos|560|30|puñado
Avellanas|630|30|puñado
Anacardos|570|30|puñado
Pasas|300|30|puñado
Dátiles|280|8|dátil
Crema de cacahuete|600|15|cucharada
Aceite de oliva|884|10|cucharada
Mayonesa|680|15|cucharada
Ketchup|100|15|cucharada
Tomate frito|80|50|cucharada grande
Salsa de soja|60|15|cucharada
Azúcar|400|5|cucharadita
Miel|304|20|cucharada
Chocolate negro|550|10|onza
Chocolate con leche|535|10|onza
Crema de cacao;nocilla,nutella|540|15|cucharada
Mermelada|250|20|cucharada
Helado|207|60|bola
Barrita de cereales|390|25|barrita
Barrita proteica|370|50|barrita
Proteína en polvo;whey|400|30|cacito
Café solo;café|2|50|taza
Café con leche|35|200|taza
Té;infusión|1|200|taza
Agua|0|200|vaso
Refresco de cola;refresco,coca cola,cola,pepsi|42|330|lata
Refresco zero;cola zero,coca cola zero,pepsi max|0|330|lata
Zumo de naranja|45|200|vaso
Cerveza;caña,birra,cervecita|43|200|caña
Cerveza botellín|43|330|botellín
Vino tinto;vino|85|150|copa
Tortilla de patatas|190|150|ración
Pizza|270|120|porción
Croquetas|240|30|croqueta
Empanada|250|120|porción
Sopa|40|250|plato
Gazpacho|50|250|vaso
Lasaña|150|250|ración
Paella|150|300|plato
Macarrones con tomate|150|250|plato
Pan con tomate|230|60|tostada
Soja texturizada;proteína de soja,soja texturizada seca|330|30|puñado
Tomate frito;salsa de tomate,tomate frito de bote|85|50|cucharón
`.trim();

const norm = (s) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
const vistos = new Set();
export const ALIMENTOS = (TABLA + "\n" + EXTRA + "\n" + BEDCA + "\n" + USDA).split("\n").filter((l) => { const k = l.split(";")[0].split("|")[0].toLowerCase(); if (vistos.has(k)) return false; vistos.add(k); return true; }).map((l) => {
  const [n, k, g, u] = l.split("|"), [nombre, sin = ""] = n.split(";");
  return { nombre, kcal100: +k, gUnidad: +g, unidad: u, clave: norm([nombre, ...sin.split(",")].join(" ")), nom: norm(nombre), sin: sin.split(",").map((x) => norm(x.trim())).filter(Boolean) };
});

const puntos = (a, q) => { const j = q.join(" "); return a.nom === j || a.sin.includes(j) ? 0 : a.nom.startsWith(q[0]) ? 1 : 2; };   // coincidencia exacta, luego «empieza por», luego el resto
// Búsqueda sin tildes: cada palabra escrita debe aparecer; primero los que empiezan por lo escrito.
export function buscarAlimento(texto, max = 8) {
  const raiz = (p) => (p.length > 4 ? p.replace(/(es|s)$/, "") : p);   // «zanahorias» encuentra «zanahoria»
  const q = norm(texto).split(/\s+/).filter((p) => p && !["de", "con", "y", "la", "el", "en"].includes(p)).map(raiz); if (!q.length) return [];
  return ALIMENTOS.filter((a) => q.every((p) => a.clave.includes(p)))
    .sort((a, b) => puntos(a, q) - puntos(b, q) || a.nombre.length - b.nombre.length).slice(0, max);
}

// ---- Ingredientes escritos a mano («2 huevos», «macarrones 80 g», «media pizza», «1 cucharada de aceite») ----
const MASA = { g: 1, gr: 1, gramo: 1, kg: 1000, ml: 1, cl: 10, l: 1000, litro: 1000 };
const UNIDADES = { cucharada: 15, cucharadita: 5, vaso: 200, taza: 200, punado: 30, scoop: 30, cacito: 30, rebanada: 30, tostada: 30, loncha: 15, porcion: 100, plato: 250, bol: 250, cuenco: 250, lata: 100, trozo: 50, pieza: 60 };
const PALABRAS = { un: 1, una: 1, uno: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, medio: 0.5, media: 0.5 };
const sing = (u) => { u = norm(u || "").trim(); return u.length > 3 ? u.replace(/(es|s)$/, "") : u; };
const valor = (x) => { x = String(x).toLowerCase().replace(",", "."); if (x in PALABRAS) return PALABRAS[x]; if (x.includes("/")) { const [a, b] = x.split("/"); return +a / +b; } return parseFloat(x); };
const NUM = "\\d+(?:[.,]\\d+)?(?:/\\d+)?|un|una|uno|dos|tres|cuatro|cinco|seis|medio|media";
const UNI = "kg|gr|g|ml|cl|l|litros?|uds?|unidad(?:es)?|cucharadas?|cucharaditas?|vasos?|tazas?|rebanadas?|tostadas?|lonchas?|porci[oó]n(?:es)?|trozos?|latas?|platos?|boles?|cuencos?|scoops?|cacitos?|pu[ñn]ados?|piezas?";
const reIni = new RegExp(`^(${NUM})\\s*(?:(${UNI})(?=\\s|$))?\\s*(?:de\\s+)?(.+)$`, "i"), reFin = new RegExp(`^(.+?)\\s+(${NUM})\\s*(?:(${UNI}))?$`, "i");
export function gramos(a, q, u) {
  const s0 = sing(u);
  if (!s0 || ["ud", "uds", "unidad"].includes(s0)) return q * (a.gUnidad || 100);
  if (MASA[s0] != null) return q * MASA[s0];
  if (norm(a.unidad || "").startsWith(s0.slice(0, 5))) return q * (a.gUnidad || 100);
  return UNIDADES[s0] != null ? q * UNIDADES[s0] : null;
}
// Busca con todas las palabras; si falla, prueba quitando palabras del final («plátano grande» → «plátano»).
function buscar1(nombre) {
  const w = nombre.trim().split(/\s+/);
  for (let k = w.length; k >= 1; k--) { const r = buscarAlimento(w.slice(0, k).join(" "), 1)[0]; if (r) return r; }
  return null;
}
export function parteIngrediente(texto) {
  const p = texto.trim(); if (!p) return null;
  let m = p.match(reIni), q, u, n;
  if (m && valor(m[1]) > 0) { q = valor(m[1]); u = m[2] || ""; n = m[3]; }
  else if ((m = p.match(reFin)) && valor(m[2]) > 0) { n = m[1]; q = valor(m[2]); u = m[3] || ""; }
  else { n = p; q = 1; u = ""; }
  n = n.trim();
  const a = buscar1(n), g = a ? gramos(a, q, u) : null;
  return { raw: p, n, q, u, a, estricto: buscarAlimento(n, 1).length > 0, kcal: a && g != null ? Math.round((a.kcal100 * g) / 100) : null };
}
// «espaguetis 100 g con 40 g de soja y tomate frito» → tres ingredientes; «café con leche» se queda entero.
export function partesDeTexto(texto) {
  const out = [];
  for (const trozo of texto.split(/[,;+\n]/)) {
    const t0 = parteIngrediente(trozo); if (!t0) continue;
    if (/\s(?:y|con|más|mas|e)\s/i.test(trozo) && !t0.estricto) for (const x of trozo.split(/\s(?:y|con|más|mas|e)\s/i)) { const q = parteIngrediente(x); if (q) out.push(q); }
    else out.push(t0);
  }
  return out;
}
// Kcal de un ingrediente de receta (cantidad + unidad + nombre). null si no se reconoce.
export function kcalIngrediente({ cantidad, unidad, nombre }) {
  const a = buscar1(nombre || ""); if (!a || !(cantidad > 0)) return null;
  const g = gramos(a, cantidad, unidad);
  return g == null ? null : Math.round((a.kcal100 * g) / 100);
}
