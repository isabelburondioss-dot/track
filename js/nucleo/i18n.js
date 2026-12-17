// Idiomas: todos los textos de la interfaz salen de i18n/es.json o i18n/gl.json.
// Una clave que falte se ve tal cual en pantalla, para detectarla enseguida.

let diccionario = {};

export async function cargarIdioma(codigo) {
  const respuesta = await fetch(`./i18n/${codigo}.json`);
  diccionario = await respuesta.json();
  document.documentElement.lang = codigo;
}

// t("nav.inicio")  ·  t("fumar.dias", { n: 12 }) con «{n}» dentro del texto.
export function t(clave, variables = {}) {
  // Singular: si n vale 1 y existe «clave.uno», se usa esa (1 día / 2 días).
  const texto = (variables.n === 1 && diccionario[`${clave}.uno`]) || diccionario[clave] || clave;
  return texto.replace(/\{(\w+)\}/g, (_, k) => variables[k] ?? "");
}
