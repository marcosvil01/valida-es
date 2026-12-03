// Casos de fuentes externas, no inventados:
// - python-stdnum (doctests de stdnum/es/*.py y tests/test_es_nif.doctest)
// - NIF públicos de empresas y organismos
// - IBAN de ejemplo del registro IBAN de SWIFT
// - DNI/NIE de muestra de las tarjetas de ejemplo (99999999R)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as v from './index.js';

const check = (fn, valid, invalid) => {
  for (const x of valid) assert.ok(fn(x), `debería ser válido: ${x}`);
  for (const x of invalid) assert.ok(!fn(x), `debería ser inválido: ${x}`);
};

test('stdnum: NIF por tipo', () => {
  assert.equal(v.nifType('11111111H'), 'DNI');
  assert.equal(v.nifType('A11111119'), 'CIF');
  assert.equal(v.nifType('X1111111G'), 'NIE');
  assert.equal(v.nifType('L1111111G'), 'KLM');
  assert.equal(v.nifType('M-1234567-L'), 'KLM');
  for (const x of ['11111111T', 'A11111118', 'X1111111A', 'L1111111C']) assert.equal(v.nifType(x), null, x);
});

test('stdnum: DNI, NIE, CIF, NIF', () => {
  check(v.isDNI, ['54362315-K'], ['54362315Z', '54362315']);
  check(v.isNIE, ['x-2482300w', 'X-5253868-R'], ['x-2482300a', 'X2482300']);
  check(v.isCIF, ['J99216582', 'B64717838', 'ES B-58378431'.slice(3)], ['J99216583', 'J992165831', 'M-1234567-L', 'O-1234567-L', 'B64717839']);
});

test('stdnum: CCC e IBAN español', () => {
  check(v.isCCC, ['1234-1234-16 1234567890'],
    ['134-1234-16 1234567890', '12X4-1234-16 1234567890', '1234-1234-00 1234567890']);
  check(v.isIBAN, ['ES77 1234-1234-16 1234567890'],
    ['ES12 1234-1234-16 1234567890', 'ES15 1234-1234-17 1234567890']);
});

test('NIF públicos de empresas y organismos', () => {
  const reales = [
    'A28015865', // Telefónica
    'A46103834', // Mercadona
    'A15075062', // Inditex
    'A39000013', // Banco Santander
    'A48010615', // Iberdrola
    'P2807900B', // Ayuntamiento de Madrid
    'Q2826000H', // Agencia Tributaria
  ];
  for (const x of reales) assert.equal(v.nifType(x), 'CIF', x);
});

test('DNI y NIE de muestra', () => {
  check(v.isDNI, ['99999999R', '00000000T'], ['99999999A']);
  check(v.isNIE, ['X0000000T'], ['X0000000R']);
});

test('IBAN de ejemplo del registro SWIFT', () => {
  check(v.isIBAN, [
    'ES9121000418450200051332', 'DE89370400440532013000', 'GB29NWBK60161331926819',
    'FR1420041010050500013M02606', 'IT60X0542811101000000123456', 'NL91ABNA0417164300',
    'BE68539007547034', 'PT50000201231234567890154', 'AD1200012030200359100100',
    'CH9300762011623852957', 'AT611904300234573201', 'IE29AIBK93115212345678',
    'LU280019400644750000', 'GR1601101250000000012300695', 'PL61109010140000071219812874',
    'SE4550000000058398257466', 'NO9386011117947', 'DK5000400440116243', 'FI2112345600000785',
  ], [
    'DE8937040044053201300',   // falta una cifra
    'NO93860111179470',        // sobra una cifra
    'GB29NWBK60161331926818',  // control mal
  ]);
});
