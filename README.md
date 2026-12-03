# valida-es

Validadores de datos españoles en un solo paquete. Sin dependencias, con tipos de TypeScript.

| Función | Valida |
|---|---|
| `isDNI`, `isNIE`, `isCIF`, `isNIFKLM` | Cada tipo de NIF con su control |
| `isNIF`, `nifType` | Cualquier NIF; `nifType` dice cuál (`'DNI' \| 'NIE' \| 'CIF' \| 'KLM'`) |
| `isIBAN` | IBAN (mod 97). Si es español, comprueba también el CCC |
| `isCCC` | Cuenta bancaria de 20 cifras con sus dígitos de control |
| `isPostalCode`, `provinceFromPostalCode` | Código postal (01–52) y su provincia |
| `isPhone`, `isMobile` | Teléfono fijo o móvil, con o sin `+34` |

Todas aceptan espacios, puntos y guiones (`12.345.678-z`, `ES91 2100 0418 ...`).

```js
import { isNIF, nifType, isIBAN, provinceFromPostalCode } from 'valida-es';

isNIF('12345678Z');                         // true
nifType('B12345674');                       // 'CIF'
isIBAN('ES91 2100 0418 4502 0005 1332');    // true
provinceFromPostalCode('08080');            // 'Barcelona'
```

## Qué comprueba y qué no

- Comprueba el formato y los dígitos de control. **No** comprueba que el documento, la empresa o la cuenta existan.
- CIF: acepta la letra o la cifra de control en todos los tipos de entidad, porque la norma es contradictoria (igual que [python-stdnum](https://github.com/arthurdejong/python-stdnum)).
- IBAN: comprueba la longitud de cada país del registro de SWIFT y, si es español, también el CCC.
- Teléfono: valida la forma (9 cifras que empiezan por 6, 7, 8 o 9), incluidos números especiales como 900 o 902.
- Las pruebas usan casos de python-stdnum, NIF públicos de empresas y los IBAN de ejemplo de SWIFT (`npm test`).
- Solo ESM. Desde CommonJS, `require('valida-es')` funciona en Node 20.19+ y 22.12+.

## English

Zero-dependency validators for Spanish data: tax IDs (DNI/NIE/CIF), IBAN + Spanish CCC, postal code → province, phone numbers. Typed.

## Licencia

MIT
