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
| `isNSS` | Número de afiliación a la Seguridad Social |

Todas aceptan espacios, puntos y guiones (`12.345.678-z`, `ES91 2100 0418 ...`).

```js
import { isNIF, nifType, isIBAN, provinceFromPostalCode } from 'valida-es';

isNIF('12345678Z');                         // true
nifType('B12345674');                       // 'CIF'
isIBAN('ES91 2100 0418 4502 0005 1332');    // true
provinceFromPostalCode('08080');            // 'Barcelona'
```

Comprueban el formato y los dígitos de control, no que el documento o la cuenta existan.

## English

Zero-dependency validators for Spanish data: tax IDs (DNI/NIE/CIF), IBAN + Spanish CCC, postal code → province, phone numbers and social security number (NSS). Typed.

## Licencia

MIT
