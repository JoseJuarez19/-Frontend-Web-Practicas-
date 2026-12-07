// evidencias/capturas.mjs — saca solas las capturas 01, 02 y 05 de la Práctica 16.
// Con el backend (3000) y el frontend (5173) corriendo:
//   npm i -D playwright && npx playwright install chromium
//   node evidencias/capturas.mjs
// Las capturas 03 (Authorization en Red) y 04 (jwt.io) se hacen a mano: ver evidencias/LEEME.md
import { chromium } from 'playwright';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const carpeta = dirname(fileURLToPath(import.meta.url));
const WEB = 'http://localhost:5173';
const salida = (n) => join(carpeta, n);

const navegador = await chromium.launch();
const pagina = await navegador.newPage({ viewport: { width: 1280, height: 720 } });

// Guarda el encabezado Authorization de la última petición a la API que lo lleve.
let authorization = null;
pagina.on('request', (r) => {
  if (r.url().startsWith('http://localhost:3000') && r.headers()['authorization']) {
    authorization = r.headers()['authorization'];
  }
});

// 01 — contraseña incorrecta: el aviso con el mensaje de la API
await pagina.goto(`${WEB}/entrar`);
await pagina.fill('input[type=email]', 'karla@itson.mx');
await pagina.fill('input[type=password]', 'contraseña-equivocada');
await pagina.click('button[type=submit]');
await pagina.waitForSelector('.aviso--error');
await pagina.screenshot({ path: salida('01-error-credenciales.png') });

// 02 — credenciales correctas: el encabezado muestra el nombre y Salir
await pagina.fill('input[type=password]', 'gimnasio2026');
await pagina.click('button[type=submit]');
await pagina.waitForSelector('.barra__usuario');
await pagina.waitForSelector('.tarjeta-clase');
await pagina.waitForLoadState('networkidle');
await pagina.screenshot({ path: salida('02-encabezado-con-sesion.png') });

// Para 04 (jwt.io): el token de esta sesión. Es de una cuenta de prueba y caduca en 1 hora.
const token = authorization?.replace('Bearer ', '');
console.log('Authorization enviado por el interceptor:', authorization ? authorization.slice(0, 40) + '…' : '(ninguno: algo falló)');
if (token) console.log('\nTOKEN para pegar en jwt.io (no lo subas al repo):\n' + token + '\n');

// 05 — cuenta nueva con el registro: queda con sesión y el encabezado muestra su nombre
await pagina.evaluate(() => localStorage.clear());
await pagina.goto(`${WEB}/registro`);
const correo = `alumno${Date.now()}@itson.mx`;
await pagina.fill('input:not([type])', 'Alumno de Prueba');
await pagina.fill('input[type=email]', correo);
await pagina.fill('input[type=password]', 'gimnasio2026');
await pagina.click('button[type=submit]');
await pagina.waitForSelector('.barra__usuario');
await pagina.waitForLoadState('networkidle');
await pagina.screenshot({ path: salida('05-cuenta-nueva-registro.png') });
console.log('Cuenta creada:', correo);

await navegador.close();
console.log('Listo: 01-error-credenciales.png, 02-encabezado-con-sesion.png, 05-cuenta-nueva-registro.png');
console.log('Faltan a mano: 03-authorization-red.png y 04-token-jwt-io.png (ver evidencias/LEEME.md)');
