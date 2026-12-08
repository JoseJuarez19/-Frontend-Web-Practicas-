// app.ts — el componente raíz (<app-root>): el tablero del panel.
// Hace el papel de App.tsx en React.
import { Component, computed, signal } from '@angular/core';
import { TarjetaClase } from './tarjeta-clase/tarjeta-clase';
import { CLASES_LOCALES } from './datos/clases-locales';
import type { Clase } from './modelos/clase';

@Component({
  selector: 'app-root',
  // Un componente standalone declara aquí los componentes que usa en su template.
  // Si falta TarjetaClase, el compilador marca NG8001.
  imports: [TarjetaClase],
  templateUrl: './app.html',
})
export class App {
  // El catálogo que se ve en pantalla: una señal (signal) que empieza con las 8 clases locales.
  protected readonly clases = signal<Clase[]>(CLASES_LOCALES);

  // Valores derivados: se recalculan solos cuando cambia el catálogo.
  protected readonly totalClases = computed(() => this.clases().length);
  protected readonly minutosSemana = computed(() =>
    this.clases().reduce((suma, c) => suma + c.duracionMin, 0),
  );
  protected readonly clasesLargas = computed(
    () => this.clases().filter((c) => c.duracionMin >= 60).length,
  );
  protected readonly catalogoCompleto = computed(
    () => this.clases().length === CLASES_LOCALES.length,
  );

  protected vaciar(): void {
    this.clases.set([]);
  }

  protected restaurar(): void {
    this.clases.set(CLASES_LOCALES);
  }
}
