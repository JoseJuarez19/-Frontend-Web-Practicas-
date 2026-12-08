// tarjeta-clase.ts — componente standalone que pinta UNA clase.
// Se generó con:  ng generate component tarjeta-clase
import { Component, input } from '@angular/core';
import type { Clase } from '../modelos/clase';

@Component({
  selector: 'app-tarjeta-clase',
  templateUrl: './tarjeta-clase.html',
})
export class TarjetaClase {
  // input.required(): el padre DEBE pasar la clase (<app-tarjeta-clase [clase]="c" />).
  // Si no la pasa, el compilador marca error. Es una señal: se lee con paréntesis, clase().
  clase = input.required<Clase>();
}
