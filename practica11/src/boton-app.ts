// src/boton-app.ts
// <boton-app>: un botón reutilizable escrito con Web Components (TypeScript puro).
//
// El contrato del componente tiene tres partes:
//   ENTRADA  → atributos: variante="primario|secundario|peligro" y deshabilitado,
//              más el texto del botón, que llega por un hueco (<slot>).
//   SALIDA   → el clic del botón (el navegador ya lo avisa solo).
//   PRIVADO  → su Shadow DOM: lo de adentro no se ve ni se toca desde afuera.

// ?inline le dice a Vite: «dame el contenido del CSS como texto» (en vez de
// pegarlo en la página), para meterlo dentro del Shadow DOM del componente.
import estilos from './boton-app.css?inline';

// Las variantes que el CSS conoce. «danger» es un alias de «peligro».
const VARIANTES = ['primario', 'secundario', 'peligro'] as const;
type Variante = (typeof VARIANTES)[number];

function aVariante(valor: string | null): Variante {
  if (valor === 'danger') return 'peligro';
  return VARIANTES.find((v) => v === valor) ?? 'primario';
}

class BotonApp extends HTMLElement {
  // Los atributos que el navegador vigila. Si uno cambia, se llama a
  // attributeChangedCallback. Los que no estén aquí se ignoran.
  static observedAttributes = ['variante', 'deshabilitado', 'disabled'];

  #boton: HTMLButtonElement;

  // CICLO DE VIDA 1 · constructor: la etiqueta se crea en memoria.
  // Aquí se arma el árbol de sombra. Todavía NO se leen atributos.
  constructor() {
    super();
    const sombra = this.attachShadow({ mode: 'open' });
    sombra.innerHTML = `
      <style>${estilos}</style>
      <button class="primario"><slot>Botón</slot></button>
    `;
    this.#boton = sombra.querySelector('button')!;
  }

  // CICLO DE VIDA 2 · connectedCallback: la etiqueta entró al documento.
  // Ya hay atributos que leer, así que se pinta el estado inicial.
  connectedCallback() {
    this.#pintar();
  }

  // CICLO DE VIDA 3 · attributeChangedCallback: cambió un atributo vigilado.
  // Por eso cambiar variante="danger" en el HTML cambia el color SIN tocar TS.
  attributeChangedCallback() {
    this.#pintar();
  }

  // CICLO DE VIDA 4 · disconnectedCallback: la etiqueta salió del documento.
  // Aquí se limpiaría lo que se haya dejado abierto (listeners globales,
  // temporizadores). Este botón no deja nada, así que no hay nada que limpiar.
  disconnectedCallback() {}

  // CICLO DE VIDA 5 · adoptedCallback: la etiqueta cambió de documento
  // (p. ej. a un iframe). Casi nunca se usa.
  adoptedCallback() {}

  // Copia el estado de los atributos al botón de adentro.
  #pintar() {
    this.#boton.className = aVariante(this.getAttribute('variante'));
    // Un atributo booleano existe o no existe: no importa su valor.
    this.#boton.disabled =
      this.hasAttribute('deshabilitado') || this.hasAttribute('disabled');
  }
}

// El nombre DEBE llevar guion: así el navegador sabe que es una etiqueta
// propia y no choca con ninguna etiqueta HTML actual o futura (div, button…).
customElements.define('boton-app', BotonApp);
