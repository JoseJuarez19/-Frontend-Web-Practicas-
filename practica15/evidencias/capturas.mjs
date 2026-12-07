// evidencias/capturas.mjs — saca solas las capturas 01 a 04 y escribe un registro de red (Link vs <a href>).
// Con el backend (3000) y el frontend (5173) corriendo:
//   npm i -D playwright && npx playwright install chromium
//   node evidencias/capturas.mjs
import { chromium } from 'playwright';
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const carpeta = dirname(fileURLToPath(import.meta.url));
const WEB = 'http://localhost:5173';
const salida = (nombre) => join(carpeta, nombre);

const navegador = await chromium.launch();
const pagina = await navegador.newPage({ viewport: { width: 1280, height: 900 } });

// 01 — catálogo (esperamos a que carguen las imágenes)
await pagina.goto(`${WEB}/clases`);
await pagina.waitForSelector('.tarjeta-clase');
await pagina.waitForLoadState('networkidle');
await pagina.screenshot({ path: salida('01-catalogo.png'), fullPage: true });

// 02 — detalle de la clase 1: el viernes 18:00 tiene cupo de 1 y está «Lleno»
await pagina.goto(`${WEB}/clases/1`);
await pagina.waitForSelector('.horario__lleno');
await pagina.waitForLoadState('networkidle');
await pagina.screenshot({ path: salida('02-detalle-horario-lleno.png'), fullPage: true });

// 03 — 404 con encabezado y pie
await pagina.goto(`${WEB}/esta-ruta-no-existe`);
await pagina.waitForSelector('.vacio__codigo');
await pagina.screenshot({ path: salida('03-404.png'), fullPage: true });

// 04 — registro de red: clic en una tarjeta (Link) contra una navegación completa (lo que hace <a href>)
async function peticionesTras(accion) {
  await pagina.goto(`${WEB}/clases`);
  await pagina.waitForSelector('.tarjeta-clase');
  await pagina.waitForLoadState('networkidle');
  const lista = [];
  const alPedir = (r) => lista.push(`${r.resourceType().padEnd(9)} ${r.method()} ${r.url()}`);
  pagina.on('request', alPedir);
  await accion();
  await pagina.waitForSelector('.detalle');
  await pagina.waitForLoadState('networkidle');
  pagina.off('request', alPedir);
  return lista;
}
const conLink = await peticionesTras(() => pagina.click('.tarjeta-clase >> nth=0'));
const conHref = await peticionesTras(() => pagina.evaluate(() => { window.location.href = '/clases/1'; }));

writeFileSync(
  salida('04-registro-red.txt'),
  `CON <Link>  (${conLink.length} peticiones)\n${conLink.join('\n')}\n\n` +
  `CON <a href>  (${conHref.length} peticiones)\n${conHref.join('\n')}\n`,
);

await navegador.close();
console.log('Listo: 01-catalogo.png, 02-detalle-horario-lleno.png, 03-404.png y 04-registro-red.txt');
console.log('Faltan las dos de la pestaña Red (F12): 05-red-con-link.png y 06-red-con-a-href.png. Ver evidencias/LEEME.md');
