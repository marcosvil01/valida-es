import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as v from './index.js';

test('DNI', () => {
  assert.ok(v.isDNI('12345678Z'));
  assert.ok(v.isDNI('12.345.678-z'));
  assert.ok(!v.isDNI('12345678A'));
  assert.ok(!v.isDNI('1234567Z'));
  assert.ok(!v.isDNI(null));
});

test('NIE', () => {
  assert.ok(v.isNIE('X1234567L'));
  assert.ok(v.isNIE('Y1234567X'));
  assert.ok(!v.isNIE('X1234567A'));
  assert.ok(!v.isNIE('12345678Z'));
});

test('CIF', () => {
  assert.ok(v.isCIF('B12345674'));   // tipo B: control cifra
  assert.ok(!v.isCIF('B1234567D'));  // tipo B no admite letra
  assert.ok(v.isCIF('Q1234567D'));   // tipo Q: control letra
  assert.ok(!v.isCIF('Q12345674'));
  assert.ok(v.isCIF('G12345674') && v.isCIF('G1234567D')); // tipo G: ambas
  assert.ok(!v.isCIF('B12345675'));
});

test('nifType / isNIF', () => {
  assert.equal(v.nifType('12345678Z'), 'DNI');
  assert.equal(v.nifType('X1234567L'), 'NIE');
  assert.equal(v.nifType('B12345674'), 'CIF');
  assert.equal(v.nifType('K1234567L'), 'KLM');
  assert.equal(v.nifType('hola'), null);
  assert.ok(!v.isNIF(''));
});

test('IBAN y CCC', () => {
  assert.ok(v.isIBAN('ES91 2100 0418 4502 0005 1332'));
  assert.ok(v.isCCC('21000418450200051332'));
  assert.ok(!v.isCCC('21000418460200051332'));
  assert.ok(!v.isIBAN('ES9121000418450200051333'));
  assert.ok(v.isIBAN('DE89370400440532013000'));
  assert.ok(v.isIBAN('GB29NWBK60161331926819'));
  assert.ok(!v.isIBAN('ES912100041845020005133')); // longitud
});

test('Código postal y provincia', () => {
  assert.ok(v.isPostalCode('28001'));
  assert.ok(!v.isPostalCode('53001'));
  assert.ok(!v.isPostalCode('00001'));
  assert.equal(v.provinceFromPostalCode('08080'), 'Barcelona');
  assert.equal(v.provinceFromPostalCode('99999'), null);
});

test('Teléfonos', () => {
  assert.ok(v.isPhone('+34 612 345 678'));
  assert.ok(v.isPhone('912345678'));
  assert.ok(!v.isPhone('512345678'));
  assert.ok(v.isMobile('0034 712345678'));
  assert.ok(!v.isMobile('912345678'));
});

test('NSS', () => {
  // número < 10 millones: base = prov*10^7 + num -> 28*10^7 + 1234567 = 281234567 % 97 = 42
  assert.equal((28 * 10_000_000 + 1234567) % 97, 42);
  assert.ok(v.isNSS('28 01234567 42'));
  assert.ok(v.isNSS('28/01234567/42'));
  assert.ok(!v.isNSS('280123456743'));
  // número >= 10 millones: base = cifras concatenadas -> 2812345678 % 97
  const c = String(2812345678 % 97).padStart(2, '0');
  assert.ok(v.isNSS('2812345678' + c));
});
