# Discrepancias entre fuentes de datos

Generado el 2026-11-30. Se marca una discrepancia cuando el mismo nutriente difiere más de un 25 % entre la fuente
principal del alimento y otra fuente, y el valor es relevante (al menos un 5 % del objetivo diario en 100 g).
Mientras no se decida, la app usa la fuente principal.

Para decidir, añade una entrada en `data/foods/decisions.json` con la clave de la tabla, por ejemplo:
`"lentejas-cocidas|iron|usda-foundation-2026-10": { "sourceId": "usda-foundation-2026-10" }`,
`{ "method": "mean" }` o `{ "value": 3.1 }`. Puedes añadir `"note"` con el motivo.

Pendientes: 124. Resueltas: 0.

| Clave | Alimento (principal / otra fuente) | Nutriente | Principal (por 100 g) | Otra (por 100 g) | Diferencia |
| --- | --- | --- | --- | --- | --- |
| `tortilla-trigo\|vit_e\|usda-foundation-2026-10` | Tortilla de trigo (Tortillas, ready-to-bake or -fry, flour, shelf stable / Tortilla, wheat flour, shelf stable) | Vitamina E | 0.86 mg | 0 mg | 100 % |
| `aguacate\|vit_c\|usda-foundation-2026-10` | Aguacate (Avocados, raw, all commercial varieties / Avocado, Hass, peeled, raw) | Vitamina C | 10 mg | 0 mg | 100 % |
| `fresas\|ala\|usda-foundation-2026-10` | Fresas (Strawberries, raw / Strawberries, raw) | Ácido alfa-linolénico (omega-3) | 0.065 g | 0 g | 100 % |
| `huevo\|copper\|usda-foundation-2026-10` | Huevo de gallina (Egg, whole, raw, fresh / Eggs, Grade A, Large, egg whole) | Cobre | 0.072 mg | 0 mg | 100 % |
| `aceite-girasol\|ala\|usda-foundation-2026-10` | Aceite de girasol (Oil, sunflower, linoleic, (approx. 65%) / Oil, sunflower) | Ácido alfa-linolénico (omega-3) | 0 g | 0.163 g | 100 % |
| `yogur-natural\|vit_d\|usda-foundation-2026-10` | Yogur natural (Yogurt, plain, whole milk / Yogurt, plain, whole milk) | Vitamina D | 0.1 µg | 0.778 µg | 87 % |
| `leche-entera\|ala\|usda-foundation-2026-10` | Leche entera (Milk, whole, 3.25% milkfat, with added vitamin D / Milk, whole, 3.25% milkfat, with added vitamin D) | Ácido alfa-linolénico (omega-3) | 0.075 g | 0.012 g | 84 % |
| `pan-integral\|vit_e\|usda-foundation-2026-10` | Pan integral (Bread, whole-wheat, commercially prepared / Bread, 100% whole wheat, commercial) | Vitamina E | 2.66 mg | 0.44 mg | 83 % |
| `mayonesa\|vit_b2\|usda-foundation-2026-10` | Mayonesa (Salad dressing, mayonnaise, regular / Mayonnaise, Regular) | Riboflavina (B2) | 0.019 mg | 0.109 mg | 83 % |
| `semillas-lino\|selenium\|usda-foundation-2026-10` | Semillas de lino (Seeds, flaxseed / Flaxseed, ground) | Selenio | 25.4 µg | 135.9 µg | 81 % |
| `hummus\|selenium\|usda-foundation-2026-10` | Hummus (Hummus, commercial / Hummus, commercial) | Selenio | 4.7 µg | 16.2 µg | 71 % |
| `melon\|vit_c\|usda-foundation-2026-10` | Melón (Melons, cantaloupe, raw / Melons, cantaloupe, raw) | Vitamina C | 36.7 mg | 10.9 mg | 70 % |
| `aceite-girasol\|mufa\|usda-foundation-2026-10` | Aceite de girasol (Oil, sunflower, linoleic, (approx. 65%) / Oil, sunflower) | Grasas monoinsaturadas | 19.5 g | 63.37 g | 69 % |
| `aceite-girasol\|la\|usda-foundation-2026-10` | Aceite de girasol (Oil, sunflower, linoleic, (approx. 65%) / Oil, sunflower) | Ácido linoleico (omega-6) | 65.7 g | 20.53 g | 69 % |
| `aceite-girasol\|pufa\|usda-foundation-2026-10` | Aceite de girasol (Oil, sunflower, linoleic, (approx. 65%) / Oil, sunflower) | Grasas poliinsaturadas | 65.7 g | 20.71 g | 68 % |
| `ajo\|vit_c\|usda-foundation-2026-10` | Ajo (Garlic, raw / Garlic, raw) | Vitamina C | 31.2 mg | 10 mg | 68 % |
| `semillas-lino\|vit_b1\|usda-foundation-2026-10` | Semillas de lino (Seeds, flaxseed / Flaxseed, ground) | Tiamina (B1) | 1.644 mg | 0.537 mg | 67 % |
| `fresas\|vit_b9\|usda-foundation-2026-10` | Fresas (Strawberries, raw / Strawberries, raw) | Folato (B9) | 24 µg | 8 µg | 67 % |
| `pipas-girasol\|selenium\|usda-foundation-2026-10` | Pipas de girasol peladas (Seeds, sunflower seed kernels, dried / Seeds, sunflower seed, kernel, raw) | Selenio | 53 µg | 17.78 µg | 66 % |
| `semillas-chia\|manganese\|usda-foundation-2026-10` | Semillas de chía (Seeds, chia seeds, dried / Chia seeds, dry, raw) | Manganeso | 2.723 mg | 7.558 mg | 64 % |
| `tortilla-trigo\|ala\|usda-foundation-2026-10` | Tortilla de trigo (Tortillas, ready-to-bake or -fry, flour, shelf stable / Tortilla, wheat flour, shelf stable) | Ácido alfa-linolénico (omega-3) | 0.387 g | 0.141 g | 64 % |
| `tortilla-trigo\|sfa\|usda-foundation-2026-10` | Tortilla de trigo (Tortillas, ready-to-bake or -fry, flour, shelf stable / Tortilla, wheat flour, shelf stable) | Grasas saturadas | 1.225 g | 3.353 g | 63 % |
| `huevo\|vit_b6\|usda-foundation-2026-10` | Huevo de gallina (Egg, whole, raw, fresh / Eggs, Grade A, Large, egg whole) | Vitamina B6 | 0.17 mg | 0.063 mg | 63 % |
| `lechuga\|iron\|usda-foundation-2026-10` | Lechuga (Lettuce, green leaf, raw / Lettuce, leaf, green, raw) | Hierro | 0.86 mg | 0.32 mg | 63 % |
| `espinacas-crudas\|iron\|usda-foundation-2026-10` | Espinacas crudas (Spinach, raw / Spinach, mature) | Hierro | 2.71 mg | 1.054 mg | 61 % |
| `tortilla-trigo\|mufa\|usda-foundation-2026-10` | Tortilla de trigo (Tortillas, ready-to-bake or -fry, flour, shelf stable / Tortilla, wheat flour, shelf stable) | Grasas monoinsaturadas | 3.801 g | 1.533 g | 60 % |
| `fresas\|copper\|usda-foundation-2026-10` | Fresas (Strawberries, raw / Strawberries, raw) | Cobre | 0.048 mg | 0.119 mg | 60 % |
| `pan-blanco\|calcium\|usda-foundation-2026-10` | Pan blanco (Bread, white, commercially prepared, toasted / Bread, white, commercial) | Calcio | 119 mg | 288.4 mg | 59 % |
| `yogur-griego\|vit_b1\|usda-foundation-2026-10` | Yogur griego (Yogurt, Greek, plain, whole milk / Yogurt, Greek, plain, whole milk) | Tiamina (B1) | 0.023 mg | 0.055 mg | 58 % |
| `yogur-griego\|mufa\|usda-foundation-2026-10` | Yogur griego (Yogurt, Greek, plain, whole milk / Yogurt, Greek, plain, whole milk) | Grasas monoinsaturadas | 2.136 g | 0.958 g | 55 % |
| `mayonesa\|vit_e\|usda-foundation-2026-10` | Mayonesa (Salad dressing, mayonnaise, regular / Mayonnaise, Regular) | Vitamina E | 3.28 mg | 7.11 mg | 54 % |
| `champinones\|selenium\|usda-foundation-2026-10` | Champiñones (Mushrooms, white, raw / Mushrooms, white button) | Selenio | 9.3 µg | 20.05 µg | 54 % |
| `espinacas-crudas\|manganese\|usda-foundation-2026-10` | Espinacas crudas (Spinach, raw / Spinach, mature) | Manganeso | 0.897 mg | 0.426 mg | 53 % |
| `semillas-lino\|vit_b9\|usda-foundation-2026-10` | Semillas de lino (Seeds, flaxseed / Flaxseed, ground) | Folato (B9) | 87 µg | 41.45 µg | 52 % |
| `uvas\|copper\|usda-foundation-2026-10` | Uvas (Grapes, red or green (European type, such as Thompson seedless), raw / Grapes, green, seedless, raw) | Cobre | 0.127 mg | 0.061 mg | 52 % |
| `melon\|copper\|usda-foundation-2026-10` | Melón (Melons, cantaloupe, raw / Melons, cantaloupe, raw) | Cobre | 0.041 mg | 0.085 mg | 52 % |
| `champinones\|vit_b9\|usda-foundation-2026-10` | Champiñones (Mushrooms, white, raw / Mushrooms, white button) | Folato (B9) | 17 µg | 34.76 µg | 51 % |
| `aguacate\|sfa\|usda-foundation-2026-10` | Aguacate (Avocados, raw, all commercial varieties / Avocado, Hass, peeled, raw) | Grasas saturadas | 2.126 g | 4.15 g | 49 % |
| `zanahoria\|vit_b9\|usda-foundation-2026-10` | Zanahoria (Carrots, raw / Carrots, mature, raw) | Folato (B9) | 19 µg | 37.06 µg | 49 % |
| `leche-entera\|selenium\|usda-foundation-2026-10` | Leche entera (Milk, whole, 3.25% milkfat, with added vitamin D / Milk, whole, 3.25% milkfat, with added vitamin D) | Selenio | 3.7 µg | 1.9 µg | 49 % |
| `huevo\|vit_b1\|usda-foundation-2026-10` | Huevo de gallina (Egg, whole, raw, fresh / Eggs, Grade A, Large, egg whole) | Tiamina (B1) | 0.04 mg | 0.077 mg | 48 % |
| `yogur-natural\|vit_b1\|usda-foundation-2026-10` | Yogur natural (Yogurt, plain, whole milk / Yogurt, plain, whole milk) | Tiamina (B1) | 0.029 mg | 0.055 mg | 47 % |
| `tortilla-trigo\|vit_b2\|usda-foundation-2026-10` | Tortilla de trigo (Tortillas, ready-to-bake or -fry, flour, shelf stable / Tortilla, wheat flour, shelf stable) | Riboflavina (B2) | 0.124 mg | 0.229 mg | 46 % |
| `pan-integral\|vit_b6\|usda-foundation-2026-10` | Pan integral (Bread, whole-wheat, commercially prepared / Bread, 100% whole wheat, commercial) | Vitamina B6 | 0.215 mg | 0.118 mg | 45 % |
| `pimiento-rojo\|fiber\|usda-foundation-2026-10` | Pimiento rojo (Peppers, sweet, red, raw / Peppers, bell, red, raw) | Fibra | 2.1 g | 1.158 g | 45 % |
| `platano\|vit_b1\|usda-foundation-2026-10` | Plátano (Bananas, raw / Bananas, ripe and slightly ripe, raw) | Tiamina (B1) | 0.031 mg | 0.056 mg | 45 % |
| `platano\|vit_b6\|usda-foundation-2026-10` | Plátano (Bananas, raw / Bananas, ripe and slightly ripe, raw) | Vitamina B6 | 0.367 mg | 0.209 mg | 43 % |
| `aguacate\|ala\|usda-foundation-2026-10` | Aguacate (Avocados, raw, all commercial varieties / Avocado, Hass, peeled, raw) | Ácido alfa-linolénico (omega-3) | 0.111 g | 0.191 g | 42 % |
| `champinones\|fiber\|usda-foundation-2026-10` | Champiñones (Mushrooms, white, raw / Mushrooms, white button) | Fibra | 1 g | 1.717 g | 42 % |
| `yogur-natural\|vit_b2\|usda-foundation-2026-10` | Yogur natural (Yogurt, plain, whole milk / Yogurt, plain, whole milk) | Riboflavina (B2) | 0.142 mg | 0.243 mg | 42 % |
| `espinacas-crudas\|vit_b9\|usda-foundation-2026-10` | Espinacas crudas (Spinach, raw / Spinach, mature) | Folato (B9) | 194 µg | 113.4 µg | 42 % |
| `melon\|potassium\|usda-foundation-2026-10` | Melón (Melons, cantaloupe, raw / Melons, cantaloupe, raw) | Potasio | 267 mg | 157 mg | 41 % |
| `semillas-chia\|copper\|usda-foundation-2026-10` | Semillas de chía (Seeds, chia seeds, dried / Chia seeds, dry, raw) | Cobre | 0.924 mg | 1.566 mg | 41 % |
| `pimiento-rojo\|vit_b2\|usda-foundation-2026-10` | Pimiento rojo (Peppers, sweet, red, raw / Peppers, bell, red, raw) | Riboflavina (B2) | 0.085 mg | 0.142 mg | 40 % |
| `aceite-girasol\|vit_e\|usda-foundation-2026-10` | Aceite de girasol (Oil, sunflower, linoleic, (approx. 65%) / Oil, sunflower) | Vitamina E | 41.08 mg | 68.48 mg | 40 % |
| `queso-fresco\|calcium\|usda-foundation-2026-10` | Queso fresco (Cheese, cottage, creamed, with fruit / Cottage cheese, full fat, large or small curd) | Calcio | 53 mg | 88.27 mg | 40 % |
| `pasas\|vit_b1\|usda-foundation-2026-10` | Uvas pasas (Raisins, dark, seedless (Includes foods for USDA's Food Distribution Program) / Raisins, dark, seedless) | Tiamina (B1) | 0.106 mg | 0.064 mg | 40 % |
| `lechuga\|vit_c\|usda-foundation-2026-10` | Lechuga (Lettuce, green leaf, raw / Lettuce, leaf, green, raw) | Vitamina C | 9.2 mg | 15.15 mg | 39 % |
| `espinacas-crudas\|copper\|usda-foundation-2026-10` | Espinacas crudas (Spinach, raw / Spinach, mature) | Cobre | 0.13 mg | 0.079 mg | 39 % |
| `zanahoria\|vit_b2\|usda-foundation-2026-10` | Zanahoria (Carrots, raw / Carrots, mature, raw) | Riboflavina (B2) | 0.058 mg | 0.095 mg | 39 % |
| `fresas\|vit_c\|usda-foundation-2026-10` | Fresas (Strawberries, raw / Strawberries, raw) | Vitamina C | 58.8 mg | 36.3 mg | 38 % |
| `melocoton\|vit_c\|usda-foundation-2026-10` | Melocotón (Peaches, yellow, raw / Peaches, yellow, raw) | Vitamina C | 6.6 mg | 4.1 mg | 38 % |
| `lechuga\|manganese\|usda-foundation-2026-10` | Lechuga (Lettuce, green leaf, raw / Lettuce, leaf, green, raw) | Manganeso | 0.25 mg | 0.156 mg | 38 % |
| `aguacate\|vit_b9\|usda-foundation-2026-10` | Aguacate (Avocados, raw, all commercial varieties / Avocado, Hass, peeled, raw) | Folato (B9) | 81 µg | 128.7 µg | 37 % |
| `avellanas\|carbs\|usda-foundation-2026-10` | Avellanas (Nuts, hazelnuts or filberts / Nuts, hazelnuts or filberts, raw) | Hidratos de carbono | 16.7 g | 26.501 g | 37 % |
| `semillas-chia\|potassium\|usda-foundation-2026-10` | Semillas de chía (Seeds, chia seeds, dried / Chia seeds, dry, raw) | Potasio | 407 mg | 642.1 mg | 37 % |
| `kiwi\|potassium\|usda-foundation-2026-10` | Kiwi (Kiwifruit, green, raw / Kiwifruit, green, raw) | Potasio | 312 mg | 198 mg | 37 % |
| `queso-fresco\|vit_b1\|usda-foundation-2026-10` | Queso fresco (Cheese, cottage, creamed, with fruit / Cottage cheese, full fat, large or small curd) | Tiamina (B1) | 0.033 mg | 0.052 mg | 37 % |
| `pan-integral\|vit_b5\|usda-foundation-2026-10` | Pan integral (Bread, whole-wheat, commercially prepared / Bread, 100% whole wheat, commercial) | Ácido pantoténico (B5) | 0.646 mg | 0.41 mg | 37 % |
| `aguacate\|la\|usda-foundation-2026-10` | Aguacate (Avocados, raw, all commercial varieties / Avocado, Hass, peeled, raw) | Ácido linoleico (omega-6) | 1.674 g | 2.613 g | 36 % |
| `melocoton\|potassium\|usda-foundation-2026-10` | Melocotón (Peaches, yellow, raw / Peaches, yellow, raw) | Potasio | 190 mg | 122 mg | 36 % |
| `pan-blanco\|ala\|usda-foundation-2026-10` | Pan blanco (Bread, white, commercially prepared, toasted / Bread, white, commercial) | Ácido alfa-linolénico (omega-3) | 0.22 g | 0.142 g | 35 % |
| `aguacate\|vit_b6\|usda-foundation-2026-10` | Aguacate (Avocados, raw, all commercial varieties / Avocado, Hass, peeled, raw) | Vitamina B6 | 0.257 mg | 0.167 mg | 35 % |
| `pan-blanco\|vit_b3\|usda-foundation-2026-10` | Pan blanco (Bread, white, commercially prepared, toasted / Bread, white, commercial) | Niacina (B3) | 3.926 mg | 6.032 mg | 35 % |
| `espinacas-crudas\|vit_a\|usda-foundation-2026-10` | Espinacas crudas (Spinach, raw / Spinach, mature) | Vitamina A | 469 µg | 306 µg | 35 % |
| `platano\|fiber\|usda-foundation-2026-10` | Plátano (Bananas, raw / Bananas, ripe and slightly ripe, raw) | Fibra | 2.6 g | 1.7 g | 35 % |
| `leche-semidesnatada\|vit_b1\|usda-foundation-2026-10` | Leche semidesnatada (Milk, reduced fat, fluid, 2% milkfat, with added vitamin A and vitamin D / Milk, reduced fat, fluid, 2% milkfat, with added vitamin A and vitamin D) | Tiamina (B1) | 0.039 mg | 0.059 mg | 34 % |
| `huevo\|vit_b9\|usda-foundation-2026-10` | Huevo de gallina (Egg, whole, raw, fresh / Eggs, Grade A, Large, egg whole) | Folato (B9) | 47 µg | 71 µg | 34 % |
| `leche-semidesnatada\|vit_a\|usda-foundation-2026-10` | Leche semidesnatada (Milk, reduced fat, fluid, 2% milkfat, with added vitamin A and vitamin D / Milk, reduced fat, fluid, 2% milkfat, with added vitamin A and vitamin D) | Vitamina A | 55 µg | 83 µg | 34 % |
| `aguacate\|mufa\|usda-foundation-2026-10` | Aguacate (Avocados, raw, all commercial varieties / Avocado, Hass, peeled, raw) | Grasas monoinsaturadas | 9.799 g | 14.735 g | 33 % |
| `melon\|vit_b9\|usda-foundation-2026-10` | Melón (Melons, cantaloupe, raw / Melons, cantaloupe, raw) | Folato (B9) | 21 µg | 14 µg | 33 % |
| `leche-desnatada\|cholesterol\|usda-foundation-2026-10` | Leche desnatada (Milk, nonfat, fluid, with added vitamin A and vitamin D (fat free or skim) / Milk, nonfat, fluid, with added vitamin A and vitamin D (fat free or skim)) | Colesterol | 2 mg | 3 mg | 33 % |
| `aguacate\|copper\|usda-foundation-2026-10` | Aguacate (Avocados, raw, all commercial varieties / Avocado, Hass, peeled, raw) | Cobre | 0.19 mg | 0.285 mg | 33 % |
| `pina\|fiber\|usda-foundation-2026-10` | Piña (Pineapple, raw, all varieties / Pineapple, raw) | Fibra | 1.4 g | 0.935 g | 33 % |
| `espinacas-crudas\|calcium\|usda-foundation-2026-10` | Espinacas crudas (Spinach, raw / Spinach, mature) | Calcio | 99 mg | 66.64 mg | 33 % |
| `nueces\|vit_b1\|usda-foundation-2026-10` | Nueces (Nuts, walnuts, english / Nuts, walnuts, English, halves, raw) | Tiamina (B1) | 0.341 mg | 0.23 mg | 33 % |
| `pipas-girasol\|calcium\|usda-foundation-2026-10` | Pipas de girasol peladas (Seeds, sunflower seed kernels, dried / Seeds, sunflower seed, kernel, raw) | Calcio | 78 mg | 115.6 mg | 33 % |
| `tortilla-trigo\|vit_b9\|usda-foundation-2026-10` | Tortilla de trigo (Tortillas, ready-to-bake or -fry, flour, shelf stable / Tortilla, wheat flour, shelf stable) | Folato (B9) | 188 µg | 127.9 µg | 32 % |
| `pepino\|vit_k\|usda-foundation-2026-10` | Pepino (Cucumber, with peel, raw / Cucumber, with peel, raw) | Vitamina K | 16.4 µg | 24 µg | 32 % |
| `requeson\|vit_b5\|usda-foundation-2026-10` | Requesón (Cheese, ricotta, whole milk / Cheese, ricotta, whole milk) | Ácido pantoténico (B5) | 0.461 mg | 0.673 mg | 32 % |
| `ajo\|selenium\|usda-foundation-2026-10` | Ajo (Garlic, raw / Garlic, raw) | Selenio | 14.2 µg | 9.8 µg | 31 % |
| `leche-entera\|vit_a\|usda-foundation-2026-10` | Leche entera (Milk, whole, 3.25% milkfat, with added vitamin D / Milk, whole, 3.25% milkfat, with added vitamin D) | Vitamina A | 46 µg | 32 µg | 30 % |
| `zanahoria\|vit_b3\|usda-foundation-2026-10` | Zanahoria (Carrots, raw / Carrots, mature, raw) | Niacina (B3) | 0.983 mg | 1.406 mg | 30 % |
| `platano\|vit_b9\|usda-foundation-2026-10` | Plátano (Bananas, raw / Bananas, ripe and slightly ripe, raw) | Folato (B9) | 20 µg | 14 µg | 30 % |
| `lechuga\|potassium\|usda-foundation-2026-10` | Lechuga (Lettuce, green leaf, raw / Lettuce, leaf, green, raw) | Potasio | 194 mg | 277.1 mg | 30 % |
| `espinacas-crudas\|vit_b3\|usda-foundation-2026-10` | Espinacas crudas (Spinach, raw / Spinach, mature) | Niacina (B3) | 0.724 mg | 0.51 mg | 30 % |
| `cebolla\|fiber\|usda-foundation-2026-10` | Cebolla (Onions, raw / Onions, white, raw) | Fibra | 1.7 g | 1.2 g | 29 % |
| `platano\|vit_c\|usda-foundation-2026-10` | Plátano (Bananas, raw / Bananas, ripe and slightly ripe, raw) | Vitamina C | 8.7 mg | 12.3 mg | 29 % |
| `pan-integral\|vit_b1\|usda-foundation-2026-10` | Pan integral (Bread, whole-wheat, commercially prepared / Bread, 100% whole wheat, commercial) | Tiamina (B1) | 0.394 mg | 0.279 mg | 29 % |
| `pan-blanco\|fat\|usda-foundation-2026-10` | Pan blanco (Bread, white, commercially prepared, toasted / Bread, white, commercial) | Grasas | 4 g | 2.84 g | 29 % |
| `tortilla-trigo\|sugars\|usda-foundation-2026-10` | Tortilla de trigo (Tortillas, ready-to-bake or -fry, flour, shelf stable / Tortilla, wheat flour, shelf stable) | Azúcares | 2.66 g | 3.71 g | 28 % |
| `aguacate\|zinc\|usda-foundation-2026-10` | Aguacate (Avocados, raw, all commercial varieties / Avocado, Hass, peeled, raw) | Zinc | 0.64 mg | 0.46 mg | 28 % |
| `leche-desnatada\|vit_b2\|usda-foundation-2026-10` | Leche desnatada (Milk, nonfat, fluid, with added vitamin A and vitamin D (fat free or skim) / Milk, nonfat, fluid, with added vitamin A and vitamin D (fat free or skim)) | Riboflavina (B2) | 0.182 mg | 0.131 mg | 28 % |
| `mayonesa\|choline\|usda-foundation-2026-10` | Mayonesa (Salad dressing, mayonnaise, regular / Mayonnaise, Regular) | Colina | 34.2 mg | 47.49 mg | 28 % |
| `aguacate\|manganese\|usda-foundation-2026-10` | Aguacate (Avocados, raw, all commercial varieties / Avocado, Hass, peeled, raw) | Manganeso | 0.142 mg | 0.197 mg | 28 % |
| `pan-integral\|vit_b9\|usda-foundation-2026-10` | Pan integral (Bread, whole-wheat, commercially prepared / Bread, 100% whole wheat, commercial) | Folato (B9) | 42 µg | 58.24 µg | 28 % |
| `aguacate\|fat\|usda-foundation-2026-10` | Aguacate (Avocados, raw, all commercial varieties / Avocado, Hass, peeled, raw) | Grasas | 14.66 g | 20.31 g | 28 % |
| `espinacas-crudas\|fiber\|usda-foundation-2026-10` | Espinacas crudas (Spinach, raw / Spinach, mature) | Fibra | 2.2 g | 1.588 g | 28 % |
| `queso-fresco\|cholesterol\|usda-foundation-2026-10` | Queso fresco (Cheese, cottage, creamed, with fruit / Cottage cheese, full fat, large or small curd) | Colesterol | 13 mg | 18 mg | 28 % |
| `yogur-natural\|fat\|usda-foundation-2026-10` | Yogur natural (Yogurt, plain, whole milk / Yogurt, plain, whole milk) | Grasas | 3.25 g | 4.484 g | 28 % |
| `fresas\|manganese\|usda-foundation-2026-10` | Fresas (Strawberries, raw / Strawberries, raw) | Manganeso | 0.386 mg | 0.28 mg | 27 % |
| `yogur-natural\|zinc\|usda-foundation-2026-10` | Yogur natural (Yogurt, plain, whole milk / Yogurt, plain, whole milk) | Zinc | 0.59 mg | 0.428 mg | 27 % |
| `melon\|vit_a\|usda-foundation-2026-10` | Melón (Melons, cantaloupe, raw / Melons, cantaloupe, raw) | Vitamina A | 169 µg | 232 µg | 27 % |
| `queso-fresco\|phosphorus\|usda-foundation-2026-10` | Queso fresco (Cheese, cottage, creamed, with fruit / Cottage cheese, full fat, large or small curd) | Fósforo | 113 mg | 154 mg | 27 % |
| `cebolla\|sugars\|usda-foundation-2026-10` | Cebolla (Onions, raw / Onions, white, raw) | Azúcares | 4.24 g | 5.76 g | 26 % |
| `almendras\|vit_b6\|usda-foundation-2026-10` | Almendras (Nuts, almonds / Nuts, almonds, whole, raw) | Vitamina B6 | 0.137 mg | 0.101 mg | 26 % |
| `avellanas\|iron\|usda-foundation-2026-10` | Avellanas (Nuts, hazelnuts or filberts / Nuts, hazelnuts or filberts, raw) | Hierro | 4.7 mg | 3.465 mg | 26 % |
| `mandarina\|fiber\|usda-foundation-2026-10` | Mandarina (Tangerines, (mandarin oranges), raw / Mandarin, seedless, peeled, raw) | Fibra | 1.8 g | 1.328 g | 26 % |
| `champinones\|vit_b6\|usda-foundation-2026-10` | Champiñones (Mushrooms, white, raw / Mushrooms, white button) | Vitamina B6 | 0.104 mg | 0.077 mg | 26 % |
| `leche-semidesnatada\|vit_b2\|usda-foundation-2026-10` | Leche semidesnatada (Milk, reduced fat, fluid, 2% milkfat, with added vitamin A and vitamin D / Milk, reduced fat, fluid, 2% milkfat, with added vitamin A and vitamin D) | Riboflavina (B2) | 0.185 mg | 0.137 mg | 26 % |
| `copos-avena\|vit_b6\|usda-foundation-2026-10` | Copos de avena (Cereals, oats, regular and quick, not fortified, dry / Oats, whole grain, rolled, old fashioned) | Vitamina B6 | 0.1 mg | 0.135 mg | 26 % |
| `espinacas-crudas\|sodium\|usda-foundation-2026-10` | Espinacas crudas (Spinach, raw / Spinach, mature) | Sodio | 79 mg | 106.6 mg | 26 % |
| `pipas-girasol\|manganese\|usda-foundation-2026-10` | Pipas de girasol peladas (Seeds, sunflower seed kernels, dried / Seeds, sunflower seed, kernel, raw) | Manganeso | 1.95 mg | 2.63 mg | 26 % |
| `pasas\|vit_b6\|usda-foundation-2026-10` | Uvas pasas (Raisins, dark, seedless (Includes foods for USDA's Food Distribution Program) / Raisins, dark, seedless) | Vitamina B6 | 0.174 mg | 0.234 mg | 26 % |
