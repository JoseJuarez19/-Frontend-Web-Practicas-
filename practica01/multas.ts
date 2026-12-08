type Estado = 'activo' | 'devuelto' | 'vencido';

interface Prestamo {
  multa: number;
  ejemplar: number;
  estado: Estado;
  socio?: string; // opcional: puede venir o no
}

function calcularMulta(prestamo: Prestamo): number {
  const cargoFijo = 50;
  return prestamo.multa + cargoFijo;
}

function armarRecibo(prestamo: Prestamo): string {
  // socio puede ser undefined: se resuelve el caso en que no venga
  const nombre = prestamo.socio ?? 'Socio sin registrar';
  return `Recibo: ${nombre.toUpperCase()} · ejemplar ${prestamo.ejemplar} · ${prestamo.estado} · multa $${calcularMulta(prestamo)}`;
}

const prestamo: Prestamo = { multa: 350, ejemplar: 14, estado: 'vencido', socio: 'Karla' };

console.log(armarRecibo(prestamo));
console.log(calcularMulta(prestamo));
