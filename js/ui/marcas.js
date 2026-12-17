// Marcas propias y abstractas de cada módulo (no dibujan el objeto): se usan igual en la portada y en la barra inferior.
export const MARCAS = {
  inicio: `<rect x="12" y="12" width="16" height="16"/>`,
  alimentacion: `<circle cx="20" cy="20" r="13"/><line x1="7" y1="23" x2="33" y2="23"/><circle cx="20" cy="15" r="1.6" fill="currentColor" stroke="none"/>`,
  deporte: `<path d="M8 31 L8 9 L32 31 Z"/><circle cx="29" cy="10" r="2" fill="currentColor" stroke="none"/>`,
  fumar: `<line x1="6" y1="20" x2="34" y2="20"/>`,
};
export const marcaSvg = (clave, px = 40) => `<svg viewBox="0 0 40 40" width="${px}" height="${px}" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${MARCAS[clave]}</svg>`;
