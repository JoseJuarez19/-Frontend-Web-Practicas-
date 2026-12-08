// src/tarjeta-producto.ts
// <tarjeta-producto>: la tarjeta del catálogo. Usa por dentro a <boton-app>.
//
// ENTRADA  → atributos: producto-id, nombre, precio, imagen, existencia.
// SALIDA   → el evento propio «agregar» con { id, nombre, precio }.
// PRIVADO  → su Shadow DOM (estructura y estilos).

import './boton-app'; // registra <boton-app>, que esta tarjeta usa por dentro
import estilos from './tarjeta-producto.css?inline';
import type { DetalleAgregar } from './tipos';

// Formato de pesos mexicanos: 1299 → «$1,299.00»
const pesos = new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' });

class TarjetaProducto extends HTMLElement {
  static observedAttributes = ['producto-id', 'nombre', 'precio', 'imagen', 'existencia'];

  // Las piezas de adentro, guardadas para actualizarlas sin reconstruir todo.
  #imagen: HTMLImageElement;
  #titulo: HTMLElement;
  #precio: HTMLElement;
  #existencia: HTMLElement;
  #boton: HTMLElement;

  constructor() {
    super();
    const sombra = this.attachShadow({ mode: 'open' });
    // El HTML de adentro va vacío: los datos se ponen en #pintar() con
    // textContent / setAttribute, así un nombre raro no puede inyectar HTML.
    sombra.innerHTML = `
      <style>${estilos}</style>
      <article class="tarjeta">
        <img alt="">
        <div class="cuerpo">
          <h3></h3>
          <p class="precio"></p>
          <p class="existencia"></p>
          <boton-app>Agregar al carrito</boton-app>
        </div>
      </article>
    `;
    this.#imagen = sombra.querySelector('img')!;
    this.#titulo = sombra.querySelector('h3')!;
    this.#precio = sombra.querySelector('.precio')!;
    this.#existencia = sombra.querySelector('.existencia')!;
    this.#boton = sombra.querySelector('boton-app')!;

    // El clic se escucha en el botón de adentro (que vive en esta sombra).
    this.#boton.addEventListener('click', () => this.#agregar());
  }

  connectedCallback() {
    this.#pintar();
  }

  attributeChangedCallback() {
    this.#pintar();
  }

  // Un atributo SIEMPRE llega como texto: hay que convertirlo a número.
  get #existenciaNum(): number {
    const n = Number(this.getAttribute('existencia'));
    return Number.isFinite(n) ? n : 0;
  }

  get #precioNum(): number {
    const n = Number(this.getAttribute('precio'));
    return Number.isFinite(n) ? n : 0;
  }

  #pintar() {
    const nombre = this.getAttribute('nombre') ?? '';
    const agotado = this.#existenciaNum <= 0;

    this.#imagen.src = this.getAttribute('imagen') ?? '';
    this.#imagen.alt = nombre;
    this.#titulo.textContent = nombre;
    this.#precio.textContent = pesos.format(this.#precioNum);

    this.#existencia.classList.toggle('agotado', agotado);
    this.#existencia.textContent = agotado ? 'Agotado' : `${this.#existenciaNum} disponibles`;

    // Sin existencia, el botón se deshabilita (usa el atributo de <boton-app>).
    this.#boton.toggleAttribute('deshabilitado', agotado);
  }

  // SALIDA del componente: avisa hacia afuera con un evento propio.
  #agregar() {
    if (this.#existenciaNum <= 0) return; // un agotado no avisa nada

    const detalle: DetalleAgregar = {
      id: this.getAttribute('producto-id') ?? '',
      nombre: this.getAttribute('nombre') ?? '',
      precio: this.#precioNum,
    };

    // El evento nace DENTRO del árbol de sombra, por eso necesita:
    //   bubbles: true  → sube por los padres (hasta la rejilla)
    //   composed: true → puede CRUZAR la frontera del Shadow DOM
    // Sin composed, el evento se queda atrapado dentro de la tarjeta:
    // nadie afuera lo escucha y tampoco hay ningún error.
    this.#boton.dispatchEvent(
      new CustomEvent<DetalleAgregar>('agregar', {
        detail: detalle,
        bubbles: true,
        composed: true,
      }),
    );
  }
}

customElements.define('tarjeta-producto', TarjetaProducto);
