# Licencias y atribución de los datos de alimentos

El código de FitApp se publica bajo Apache 2.0 (ver `LICENSE`). Los datos de alimentos mantienen la
licencia de su fuente. `public/data/foods-v1.json` contiene datos derivados de:

| Fuente | Versión | Licencia | Atribución requerida |
| --- | --- | --- | --- |
| [ANSES-CIQUAL](https://ciqual.anses.fr/) (pendiente: la web estaba en mantenimiento el 2026-11-30) | 2020-07-07 | Licence Ouverte / Open Licence 2.0 (Etalab) | "ANSES. Table de composition nutritionnelle des aliments Ciqual 2020." |
| [USDA FoodData Central](https://fdc.nal.usda.gov/), SR Legacy | 2018-04 | Dominio público (CC0 1.0) | Recomendada: "U.S. Department of Agriculture, Agricultural Research Service. FoodData Central." |
| [USDA FoodData Central](https://fdc.nal.usda.gov/), Foundation Foods | 2026-10-29 | Dominio público (CC0 1.0) | Igual que la anterior |
| [EFSA DRV Finder](https://multimedia.efsa.europa.eu/drvs/index.htm) (objetivos, en `src/domain/nutrition/efsa.ts`) | consultado 2026-11-30 | Reutilización con cita de la fuente | Cada valor enlaza a su opinión científica |

Pendientes de revisar antes de incluirlas: BEDCA (condiciones de uso por confirmar) y Open Food Facts
(ODbL: si se incluye, irá en una carpeta aparte con su licencia, o se descargará en tiempo de ejecución).

Las porciones caseras (por ejemplo, "1 plato = 200 g") son estimaciones de FitApp y se marcan así en el dataset.
Los archivos originales de las fuentes no se suben al repositorio por su tamaño; `scripts/foods/build.ts` explica cómo regenerar el dataset.

## Archivos de origen usados en esta versión

| Archivo | SHA-256 |
| --- | --- |
| FoodData_Central_sr_legacy_food_csv_2018-04.zip | b80817294b8850530aaedf2e515c02593b1824f763a0ff356e5c2081643e6fd0 |
| FoodData_Central_foundation_food_csv_2026-10-29.zip | c3158a5d1b758f56ef20ec76d93603d2bf872e739d51f5f3079e3ef46181351a |

Para regenerar: descomprime los zip y ejecuta
`npx tsx scripts/foods/build.ts --usda-sr <dir SR Legacy> --usda-fnd <dir Foundation> [--ciqual <dir XML CIQUAL>]`.
