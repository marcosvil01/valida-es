// valida-es: validadores de datos españoles, sin dependencias.

const DNI_LETTERS = 'TRWAGMYFPDXBNJZSQVHLCKE';
const CIF_LETTERS = 'JABCDEFGHI';

/** Quita espacios, guiones y puntos y pasa a mayúsculas. */
export const normalize = (value) => String(value ?? '').replace(/[\s.\-]/g, '').toUpperCase();

/** DNI: 8 cifras + letra de control. */
export function isDNI(value) {
  const v = normalize(value);
  return /^\d{8}[A-Z]$/.test(v) && DNI_LETTERS[Number(v.slice(0, 8)) % 23] === v[8];
}

/** NIE: X/Y/Z + 7 cifras + letra de control. */
export function isNIE(value) {
  const v = normalize(value);
  if (!/^[XYZ]\d{7}[A-Z]$/.test(v)) return false;
  const n = Number('XYZ'.indexOf(v[0]) + v.slice(1, 8));
  return DNI_LETTERS[n % 23] === v[8];
}

/** CIF / NIF de persona jurídica: letra de tipo + 7 cifras + control (cifra o su letra equivalente). */
export function isCIF(value) {
  const v = normalize(value);
  if (!/^[ABCDEFGHJNPQRSUVW]\d{7}[0-9A-J]$/.test(v)) return false;
  let sum = 0;
  for (let i = 0; i < 7; i++) {
    const d = Number(v[i + 1]);
    if (i % 2 === 0) {
      const x = d * 2;
      sum += Math.floor(x / 10) + (x % 10);
    } else sum += d;
  }
  const control = (10 - (sum % 10)) % 10;
  // La norma sobre qué tipos llevan letra o cifra es contradictoria; como python-stdnum, se aceptan ambas.
  return v[8] === String(control) || v[8] === CIF_LETTERS[control];
}

/** NIF especial K/L/M (menores, residentes sin NIE, etc.): letra + 7 cifras + letra de control. */
export function isNIFKLM(value) {
  const v = normalize(value);
  return /^[KLM]\d{7}[A-Z]$/.test(v) && DNI_LETTERS[Number(v.slice(1, 8)) % 23] === v[8];
}

/** Cualquier NIF válido. Devuelve el tipo ('DNI' | 'NIE' | 'CIF' | 'KLM') o null. */
export function nifType(value) {
  if (isDNI(value)) return 'DNI';
  if (isNIE(value)) return 'NIE';
  if (isCIF(value)) return 'CIF';
  if (isNIFKLM(value)) return 'KLM';
  return null;
}

export const isNIF = (value) => nifType(value) !== null;

const cccDigit = (digits) => {
  const w = [1, 2, 4, 8, 5, 10, 9, 7, 3, 6];
  const s = [...digits].reduce((acc, d, i) => acc + Number(d) * w[i], 0);
  const r = 11 - (s % 11);
  return r === 11 ? 0 : r === 10 ? 1 : r;
};

/** CCC (cuenta bancaria española de 20 cifras) con sus dos dígitos de control. */
export function isCCC(value) {
  const v = normalize(value);
  if (!/^\d{20}$/.test(v)) return false;
  const dc = `${cccDigit('00' + v.slice(0, 8))}${cccDigit(v.slice(10))}`;
  return dc === v.slice(8, 10);
}

// Longitudes del registro IBAN de SWIFT.
const IBAN_LENGTHS = {
  AD: 24, AE: 23, AL: 28, AT: 20, AZ: 28, BA: 20, BE: 16, BG: 22, BH: 22, BR: 29, BY: 28, CH: 21,
  CR: 22, CY: 28, CZ: 24, DE: 22, DK: 18, DO: 28, EE: 20, EG: 29, ES: 24, FI: 18, FO: 18, FR: 27,
  GB: 22, GE: 22, GI: 23, GL: 18, GR: 27, GT: 28, HR: 21, HU: 28, IE: 22, IL: 23, IQ: 23, IS: 26,
  IT: 27, JO: 30, KW: 30, KZ: 20, LB: 28, LC: 32, LI: 21, LT: 20, LU: 20, LV: 21, MC: 27, MD: 24,
  ME: 22, MK: 19, MR: 27, MT: 31, MU: 30, NL: 18, NO: 15, PK: 24, PL: 28, PS: 29, PT: 25, QA: 29,
  RO: 24, RS: 22, SA: 24, SC: 31, SE: 24, SI: 19, SK: 24, SM: 27, ST: 25, SV: 28, TL: 23, TN: 24,
  TR: 26, UA: 29, VA: 22, VG: 24, XK: 20,
};

/** IBAN (mod 97 + longitud del país). Si es español, también comprueba el CCC. País fuera del registro: solo mod 97. */
export function isIBAN(value) {
  const v = normalize(value);
  if (!/^[A-Z]{2}\d{2}[A-Z0-9]{11,30}$/.test(v)) return false;
  const len = IBAN_LENGTHS[v.slice(0, 2)];
  if (len && v.length !== len) return false;
  const moved = v.slice(4) + v.slice(0, 4);
  let rem = 0;
  for (const ch of moved) {
    const n = ch >= 'A' ? String(ch.charCodeAt(0) - 55) : ch;
    for (const d of n) rem = (rem * 10 + Number(d)) % 97;
  }
  if (rem !== 1) return false;
  return v.startsWith('ES') ? isCCC(v.slice(4)) : true;
}

export const PROVINCES = {
  '01': 'Araba/Álava', '02': 'Albacete', '03': 'Alicante', '04': 'Almería', '05': 'Ávila',
  '06': 'Badajoz', '07': 'Illes Balears', '08': 'Barcelona', '09': 'Burgos', '10': 'Cáceres',
  '11': 'Cádiz', '12': 'Castellón', '13': 'Ciudad Real', '14': 'Córdoba', '15': 'A Coruña',
  '16': 'Cuenca', '17': 'Girona', '18': 'Granada', '19': 'Guadalajara', '20': 'Gipuzkoa',
  '21': 'Huelva', '22': 'Huesca', '23': 'Jaén', '24': 'León', '25': 'Lleida',
  '26': 'La Rioja', '27': 'Lugo', '28': 'Madrid', '29': 'Málaga', '30': 'Murcia',
  '31': 'Navarra', '32': 'Ourense', '33': 'Asturias', '34': 'Palencia', '35': 'Las Palmas',
  '36': 'Pontevedra', '37': 'Salamanca', '38': 'Santa Cruz de Tenerife', '39': 'Cantabria', '40': 'Segovia',
  '41': 'Sevilla', '42': 'Soria', '43': 'Tarragona', '44': 'Teruel', '45': 'Toledo',
  '46': 'Valencia', '47': 'Valladolid', '48': 'Bizkaia', '49': 'Zamora', '50': 'Zaragoza',
  '51': 'Ceuta', '52': 'Melilla',
};

/** Código postal español: 5 cifras, las dos primeras de 01 a 52. */
export function isPostalCode(value) {
  const v = String(value ?? '').trim();
  return /^\d{5}$/.test(v) && v.slice(0, 2) in PROVINCES;
}

/** Provincia a partir del código postal, o null. */
export const provinceFromPostalCode = (value) =>
  isPostalCode(value) ? PROVINCES[String(value).trim().slice(0, 2)] : null;

/** Teléfono español (fijo o móvil), con o sin +34 / 0034. */
export function isPhone(value) {
  const v = normalize(value).replace(/^(\+34|0034)/, '');
  return /^[6789]\d{8}$/.test(v);
}

/** Móvil español (empieza por 6 o 7). */
export function isMobile(value) {
  const v = normalize(value).replace(/^(\+34|0034)/, '');
  return /^[67]\d{8}$/.test(v);
}
