// Pantalla de inicio: portada con el nombre, la composición 3D y los accesos a los módulos.
import { t } from "../nucleo/i18n.js";
import { ajustes } from "../nucleo/ajustes.js";
import { Bloque } from "../nube/bloque.js";
import { h } from "../ui/campos.js";

export function inicio(c) {
  const portada = h(`<div class="portada"><div class="nube-caja"><h1 class="portada-titulo">Track</h1></div></div>`);
  c.append(portada);

  const bloque = new Bloque(portada.querySelector(".nube-caja"));
  return () => bloque.destruir();
}
