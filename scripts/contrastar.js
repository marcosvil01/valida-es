// Contraste diferencial con librerías ya usadas (solo desarrollo): node scripts/contrastar.js [n]
// Genera casos aleatorios (mitad con control correcto, mitad al azar) y cuenta discrepancias.
// CIF: aceptamos la cifra de control y su letra equivalente; spain-id exige una forma según el tipo.
// Esa diferencia es esperada y se cuenta aparte; cualquier otra hace fallar el script.
import { validDNI, validNIE, validCIF } from 'spain-id';
import { isValidIBAN } from 'ibantools';
import * as v from '../index.js';

const N = Number(process.argv[2] ?? 200000);
const rnd = (n) => Math.floor(Math.random() * n);
const digits = (n) => Array.from({ length: n }, () => rnd(10)).join('');
const L = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const DNI_L = 'TRWAGMYFPDXBNJZSQVHLCKE';

function mod97(s) {
  let r = 0;
  for (const ch of s) for (const d of ch >= 'A' ? String(ch.charCodeAt(0) - 55) : ch) r = (r * 10 + Number(d)) % 97;
  return r;
}
const withIbanCheck = (cc, bban) => cc + String(98 - mod97(bban + cc + '00')).padStart(2, '0') + bban;

const gens = {
  DNI: () => { const d = digits(8); return d + (Math.random() < 0.5 ? DNI_L[Number(d) % 23] : L[rnd(26)]); },
  NIE: () => { const p = 'XYZ'[rnd(3)], d = digits(7); return p + d + (Math.random() < 0.5 ? DNI_L[Number('XYZ'.indexOf(p) + d) % 23] : L[rnd(26)]); },
  CIF: () => {
    const p = 'ABCDEFGHJNPQRSUVW'[rnd(17)], d = digits(7);
    let s = 0;
    for (let i = 0; i < 7; i++) { const x = Number(d[i]); if (i % 2 === 0) { const y = x * 2; s += Math.floor(y / 10) + (y % 10); } else s += x; }
    const c = (10 - (s % 10)) % 10;
    const r = Math.random();
    return p + d + (r < 0.33 ? String(c) : r < 0.66 ? 'JABCDEFGHI'[c] : '0123456789ABCDEFGHIJ'[rnd(20)]);
  },
  IBAN_ES: () => withIbanCheck('ES', digits(20)), // IBAN siempre bien; el CCC acierta ~1/100 veces
  IBAN_ES_OK: () => { // CCC correcto construido
    const w = [1, 2, 4, 8, 5, 10, 9, 7, 3, 6];
    const dc = (s) => { const r = 11 - ([...s].reduce((a, x, i) => a + Number(x) * w[i], 0) % 11); return r === 11 ? 0 : r === 10 ? 1 : r; };
    const eo = digits(8), acc = digits(10);
    return withIbanCheck('ES', eo + dc('00' + eo) + dc(acc) + acc);
  },
};

// La otra forma del mismo control (cifra <-> letra) la acepta la referencia: diferencia esperada.
const otraForma = (x) => {
  const c = x[8], alt = /\d/.test(c) ? 'JABCDEFGHI'[c] : String('JABCDEFGHI'.indexOf(c));
  return validCIF(x.slice(0, 8) + alt);
};

const pairs = {
  DNI: [v.isDNI, validDNI], NIE: [v.isNIE, validNIE], CIF: [v.isCIF, validCIF],
  IBAN_ES: [v.isIBAN, isValidIBAN], IBAN_ES_OK: [v.isIBAN, isValidIBAN],
};

let total = 0;
for (const [k, gen] of Object.entries(gens)) {
  const [mine, ref] = pairs[k];
  let ok = 0, diff = 0, esperadas = 0; const ejemplos = [];
  for (let i = 0; i < N; i++) {
    const x = gen(); const a = mine(x), b = ref(x);
    if (a) ok++;
    if (a !== b && k === 'CIF' && a && !b && otraForma(x)) { esperadas++; continue; }
    if (a !== b) { diff++; if (ejemplos.length < 5) ejemplos.push(`${x} nuestro=${a} ref=${b}`); }
  }
  total += diff;
  console.log(`${k.padEnd(10)} casos=${N} válidos=${ok} discrepancias=${diff}${k === 'CIF' ? ` forma-del-control=${esperadas}` : ''}`, ejemplos.length ? '\n  ' + ejemplos.join('\n  ') : '');
}
process.exitCode = total ? 1 : 0;
