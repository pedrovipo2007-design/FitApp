/**
 * Lista curada de alimentos habituales en España para el primer prototipo.
 *
 * Cada alimento tiene nombre en español, categoría, etiquetas (para tipos de dieta y alérgenos),
 * porciones caseras y cómo buscarlo en cada fuente:
 * - `ciqual`: palabras que deben aparecer en el nombre francés de CIQUAL.
 * - `usda`: palabras que deben aparecer en la descripción de USDA (SR Legacy / Foundation).
 * El script de construcción elige la mejor coincidencia y la guarda en `data/foods/mapping.lock.json`
 * para revisarla; una vez revisada, el id fijado en el lock manda sobre la búsqueda.
 *
 * Los gramos de las porciones son medidas caseras habituales (estimación de FitApp); si USDA da una
 * porción equivalente, se añade también con su fuente.
 */
import type { FoodCategory, FoodState, FoodTag } from '../../src/domain/nutrition/types';

export interface CoreFood {
  key: string;
  name: string;
  synonyms?: string[];
  category: FoodCategory;
  tags: FoodTag[];
  state: FoodState;
  ciqual?: string[];
  usda?: string[];
  /** Palabras para USDA Foundation Foods (descripciones distintas de SR Legacy). */
  usdaFoundation?: string[];
  /** Palabras que excluyen una coincidencia (p. ej. "salt" para evitar versiones con sal). */
  not?: string[];
  portions?: [string, number][];
  densityGPerMl?: number;
  base?: '100g' | '100ml';
}

const A: FoodTag[] = ['animal'];

export const CORE_FOODS: CoreFood[] = [
  // Cereales y derivados
  { key: 'arroz-blanco-cocido', name: 'Arroz blanco cocido', category: 'cereals', tags: ['refined_grain'], state: 'cooked', ciqual: ['riz blanc', 'cuit'], usda: ['rice, white', 'long-grain', 'cooked'], not: ['salt', 'instant'], portions: [['1 plato', 200], ['1 guarnición', 120]] },
  { key: 'arroz-integral-cocido', name: 'Arroz integral cocido', category: 'cereals', tags: ['whole_grain'], state: 'cooked', ciqual: ['riz complet', 'cuit'], usda: ['rice, brown', 'long-grain', 'cooked'], portions: [['1 plato', 200]] },
  { key: 'pasta-cocida', name: 'Pasta cocida', synonyms: ['macarrones', 'espaguetis'], category: 'cereals', tags: ['refined_grain', 'gluten'], state: 'cooked', ciqual: ['pâtes alimentaires', 'cuites'], usda: ['pasta, cooked', 'enriched', 'without added salt'], portions: [['1 plato', 200]] },
  { key: 'pasta-integral-cocida', name: 'Pasta integral cocida', category: 'cereals', tags: ['whole_grain', 'gluten'], state: 'cooked', ciqual: ['pâtes alimentaires', 'complètes', 'cuites'], usda: ['pasta, whole-wheat, cooked'], portions: [['1 plato', 200]] },
  { key: 'pan-blanco', name: 'Pan blanco', synonyms: ['barra', 'baguette'], category: 'cereals', tags: ['refined_grain', 'gluten'], state: 'processed', ciqual: ['baguette, courante'], usda: ['bread, white, commercially prepared'], usdaFoundation: ['bread, white, commercial'], not: ['toasted', 'low sodium'], portions: [['1 rebanada', 30], ['1 bocadillo (1/3 barra)', 80]] },
  { key: 'pan-integral', name: 'Pan integral', category: 'cereals', tags: ['whole_grain', 'gluten'], state: 'processed', ciqual: ['pain complet'], usda: ['bread, whole-wheat, commercially prepared'], usdaFoundation: ['bread, 100% whole wheat, commercial'], portions: [['1 rebanada', 30]] },
  { key: 'copos-avena', name: 'Copos de avena', synonyms: ['avena'], category: 'cereals', tags: ['whole_grain', 'gluten'], state: 'raw', ciqual: ["flocons d'avoine"], usda: ['oats', 'regular and quick', 'dry'], usdaFoundation: ['oats, whole grain, rolled, old fashioned'], portions: [['1 ración', 40], ['1 cucharada', 10]] },
  { key: 'cuscus-cocido', name: 'Cuscús cocido', category: 'cereals', tags: ['refined_grain', 'gluten'], state: 'cooked', ciqual: ['semoule de blé dur', 'cuite'], usda: ['couscous, cooked'], portions: [['1 plato', 180]] },
  { key: 'quinoa-cocida', name: 'Quinoa cocida', category: 'cereals', tags: ['whole_grain'], state: 'cooked', ciqual: ['quinoa', 'cuit'], usda: ['quinoa, cooked'], portions: [['1 plato', 185]] },
  { key: 'patata-cocida', name: 'Patata cocida', category: 'vegetables', tags: [], state: 'cooked', ciqual: ['pomme de terre', 'bouillie'], usda: ['potatoes, boiled, cooked without skin, flesh, without salt'], portions: [['1 patata mediana', 150]] },
  { key: 'tortilla-trigo', name: 'Tortilla de trigo', category: 'cereals', tags: ['refined_grain', 'gluten'], state: 'processed', ciqual: ['galette de blé', 'tortilla'], usda: ['tortillas, ready-to-bake or -fry, flour'], usdaFoundation: ['tortilla, wheat flour, shelf stable'], portions: [['1 tortilla', 40]] },
  { key: 'cereales-desayuno', name: 'Cereales de desayuno tipo copos de maíz', category: 'cereals', tags: ['refined_grain', 'ultra_processed'], state: 'processed', ciqual: ['pétales de maïs'], usda: ['cereals ready-to-eat', 'corn flakes'], portions: [['1 bol', 30]] },

  // Legumbres
  { key: 'lentejas-cocidas', name: 'Lentejas cocidas', category: 'legumes', tags: [], state: 'cooked', ciqual: ['lentille', 'cuite'], usda: ['lentils, mature seeds, cooked, boiled, without salt'], portions: [['1 plato', 200]] },
  { key: 'garbanzos-cocidos', name: 'Garbanzos cocidos', category: 'legumes', tags: [], state: 'cooked', ciqual: ['pois chiche', 'cuit'], usda: ['chickpeas', 'cooked, boiled, without salt'], portions: [['1 plato', 200]] },
  { key: 'alubias-blancas-cocidas', name: 'Alubias blancas cocidas', synonyms: ['judías blancas'], category: 'legumes', tags: [], state: 'cooked', ciqual: ['haricot blanc', 'cuit'], usda: ['beans, white, mature seeds, cooked, boiled, without salt'], portions: [['1 plato', 200]] },
  { key: 'alubias-rojas-cocidas', name: 'Alubias rojas cocidas', category: 'legumes', tags: [], state: 'cooked', ciqual: ['haricot rouge', 'cuit'], usda: ['beans, kidney, red, mature seeds, cooked, boiled, without salt'], portions: [['1 plato', 200]] },
  { key: 'guisantes', name: 'Guisantes', category: 'legumes', tags: [], state: 'cooked', ciqual: ['petits pois', 'cuits'], usda: ['peas, green', 'cooked, boiled, drained, without salt'], not: ['frozen', 'canned'], portions: [['1 guarnición', 100]] },
  { key: 'tofu', name: 'Tofu', category: 'legumes', tags: ['soy'], state: 'processed', ciqual: ['tofu nature'], usda: ['tofu, raw, firm', 'prepared with calcium sulfate'], portions: [['1 ración', 100]] },
  { key: 'bebida-soja', name: 'Bebida de soja', category: 'beverages', tags: ['soy'], state: 'processed', ciqual: ['boisson au soja', 'nature'], usda: ['soymilk', 'original and vanilla', 'unfortified'], portions: [['1 vaso', 250]], base: '100ml', densityGPerMl: 1.03 },
  { key: 'hummus', name: 'Hummus', category: 'legumes', tags: [], state: 'processed', ciqual: ['houmous'], usda: ['hummus, commercial'], usdaFoundation: ['hummus, commercial'], portions: [['1 cucharada', 15]] },

  // Verduras y hortalizas
  { key: 'tomate', name: 'Tomate', category: 'vegetables', tags: [], state: 'raw', ciqual: ['tomate, crue'], usda: ['tomatoes, red, ripe, raw, year round average'], portions: [['1 tomate mediano', 120]] },
  { key: 'lechuga', name: 'Lechuga', category: 'vegetables', tags: [], state: 'raw', ciqual: ['laitue, crue'], usda: ['lettuce, green leaf, raw'], usdaFoundation: ['lettuce, leaf, green, raw'], portions: [['1 plato de ensalada', 60]] },
  { key: 'zanahoria', name: 'Zanahoria', category: 'vegetables', tags: [], state: 'raw', ciqual: ['carotte, crue'], usda: ['carrots, raw'], usdaFoundation: ['carrots, mature, raw'], portions: [['1 zanahoria mediana', 70]] },
  { key: 'cebolla', name: 'Cebolla', category: 'vegetables', tags: [], state: 'raw', ciqual: ['oignon, cru'], usda: ['onions, raw'], usdaFoundation: ['onions, white, raw'], portions: [['1 cebolla mediana', 110]] },
  { key: 'pimiento-rojo', name: 'Pimiento rojo', category: 'vegetables', tags: [], state: 'raw', ciqual: ['poivron rouge, cru'], usda: ['peppers, sweet, red, raw'], usdaFoundation: ['peppers, bell, red, raw'], portions: [['1 pimiento', 150]] },
  { key: 'pepino', name: 'Pepino', category: 'vegetables', tags: [], state: 'raw', ciqual: ['concombre', 'cru'], usda: ['cucumber, with peel, raw'], usdaFoundation: ['cucumber, with peel, raw'], portions: [['1 pepino', 200]] },
  { key: 'calabacin', name: 'Calabacín', category: 'vegetables', tags: [], state: 'cooked', ciqual: ['courgette', 'cuite'], usda: ['squash, summer, zucchini', 'cooked, boiled, drained, without salt'], portions: [['1 guarnición', 150]] },
  { key: 'berenjena', name: 'Berenjena', category: 'vegetables', tags: [], state: 'cooked', ciqual: ['aubergine', 'cuite'], usda: ['eggplant, cooked, boiled, drained, without salt'], portions: [['1 guarnición', 150]] },
  { key: 'brocoli', name: 'Brócoli cocido', category: 'vegetables', tags: [], state: 'cooked', ciqual: ['brocoli', 'cuit'], usda: ['broccoli, cooked, boiled, drained, without salt'], not: ['frozen'], portions: [['1 guarnición', 150]] },
  { key: 'coliflor', name: 'Coliflor cocida', category: 'vegetables', tags: [], state: 'cooked', ciqual: ['chou-fleur', 'cuit'], usda: ['cauliflower, cooked, boiled, drained, without salt'], not: ['frozen'], portions: [['1 guarnición', 150]] },
  { key: 'espinacas-cocidas', name: 'Espinacas cocidas', category: 'vegetables', tags: [], state: 'cooked', ciqual: ['épinard', 'cuit'], usda: ['spinach, cooked, boiled, drained, without salt'], not: ['frozen', 'canned'], portions: [['1 guarnición', 150]] },
  { key: 'espinacas-crudas', name: 'Espinacas crudas', category: 'vegetables', tags: [], state: 'raw', ciqual: ['épinard, cru'], usda: ['spinach, raw'], usdaFoundation: ['spinach, mature'], portions: [['1 plato de ensalada', 60]] },
  { key: 'judias-verdes', name: 'Judías verdes cocidas', category: 'vegetables', tags: [], state: 'cooked', ciqual: ['haricot vert', 'cuit'], usda: ['beans, snap, green, cooked, boiled, drained, without salt'], not: ['frozen', 'canned'], portions: [['1 guarnición', 150]] },
  { key: 'champinones', name: 'Champiñones', category: 'vegetables', tags: [], state: 'raw', ciqual: ['champignon de Paris', 'cru'], usda: ['mushrooms, white, raw'], usdaFoundation: ['mushrooms, white button'], portions: [['1 ración', 100]] },
  { key: 'ajo', name: 'Ajo', category: 'vegetables', tags: [], state: 'raw', ciqual: ['ail, cru'], usda: ['garlic, raw'], usdaFoundation: ['garlic, raw'], portions: [['1 diente', 4]] },
  { key: 'boniato', name: 'Boniato asado', synonyms: ['batata'], category: 'vegetables', tags: [], state: 'cooked', ciqual: ['patate douce', 'cuite'], usda: ['sweet potato, cooked, baked in skin, flesh, without salt'], portions: [['1 boniato mediano', 150]] },
  { key: 'calabaza', name: 'Calabaza cocida', category: 'vegetables', tags: [], state: 'cooked', ciqual: ['potiron', 'cuit'], usda: ['pumpkin, cooked, boiled, drained, without salt'], portions: [['1 guarnición', 150]] },
  { key: 'aguacate', name: 'Aguacate', category: 'fruits', tags: [], state: 'raw', ciqual: ['avocat, pulpe, cru'], usda: ['avocados, raw, all commercial varieties'], usdaFoundation: ['avocado, hass, peeled, raw'], portions: [['1/2 aguacate', 70]] },
  { key: 'tomate-triturado', name: 'Tomate triturado en conserva', category: 'vegetables', tags: [], state: 'processed', ciqual: ['tomate', 'concassée', 'appertisée'], usda: ['tomatoes, red, ripe, canned, packed in tomato juice'], portions: [['1 cucharada', 15]] },

  // Frutas
  { key: 'manzana', name: 'Manzana', category: 'fruits', tags: [], state: 'raw', ciqual: ['pomme', 'pulpe et peau', 'crue'], usda: ['apples, raw, with skin'], usdaFoundation: ['apples, gala, with skin, raw'], portions: [['1 manzana mediana', 180]] },
  { key: 'platano', name: 'Plátano', synonyms: ['banana'], category: 'fruits', tags: [], state: 'raw', ciqual: ['banane, pulpe, crue'], usda: ['bananas, raw'], usdaFoundation: ['bananas, ripe and slightly ripe, raw'], portions: [['1 plátano mediano', 120]] },
  { key: 'naranja', name: 'Naranja', category: 'fruits', tags: [], state: 'raw', ciqual: ['orange, pulpe, crue'], usda: ['oranges, raw, all commercial varieties'], usdaFoundation: ['oranges, raw, navels'], portions: [['1 naranja mediana', 130]] },
  { key: 'mandarina', name: 'Mandarina', category: 'fruits', tags: [], state: 'raw', ciqual: ['clémentine', 'pulpe, crue'], usda: ['tangerines', 'raw'], usdaFoundation: ['mandarin, seedless, peeled, raw'], portions: [['1 mandarina', 75]] },
  { key: 'pera', name: 'Pera', category: 'fruits', tags: [], state: 'raw', ciqual: ['poire', 'crue'], usda: ['pears, raw'], usdaFoundation: ['pears, raw, bartlett'], portions: [['1 pera mediana', 170]] },
  { key: 'fresas', name: 'Fresas', category: 'fruits', tags: [], state: 'raw', ciqual: ['fraise, crue'], usda: ['strawberries, raw'], usdaFoundation: ['strawberries, raw'], portions: [['1 taza', 150]] },
  { key: 'uvas', name: 'Uvas', category: 'fruits', tags: [], state: 'raw', ciqual: ['raisin', 'blanc', 'cru'], usda: ['grapes, red or green', 'raw'], usdaFoundation: ['grapes, green, seedless, raw'], portions: [['1 racimo pequeño', 120]] },
  { key: 'kiwi', name: 'Kiwi', category: 'fruits', tags: [], state: 'raw', ciqual: ['kiwi, pulpe, cru'], usda: ['kiwifruit, green, raw'], usdaFoundation: ['kiwifruit, green, raw'], portions: [['1 kiwi', 75]] },
  { key: 'melocoton', name: 'Melocotón', category: 'fruits', tags: [], state: 'raw', ciqual: ['pêche, pulpe et peau, crue'], usda: ['peaches, yellow, raw'], usdaFoundation: ['peaches, yellow, raw'], portions: [['1 melocotón', 150]] },
  { key: 'sandia', name: 'Sandía', category: 'fruits', tags: [], state: 'raw', ciqual: ['pastèque, pulpe, crue'], usda: ['watermelon, raw'], usdaFoundation: ['watermelon, seedless, flesh only, raw'], portions: [['1 tajada', 250]] },
  { key: 'melon', name: 'Melón', category: 'fruits', tags: [], state: 'raw', ciqual: ['melon cantaloup', 'pulpe, cru'], usda: ['melons, cantaloupe, raw'], usdaFoundation: ['melons, cantaloupe, raw'], portions: [['1 tajada', 200]] },
  { key: 'pina', name: 'Piña', category: 'fruits', tags: [], state: 'raw', ciqual: ['ananas, pulpe, cru'], usda: ['pineapple, raw, all varieties'], usdaFoundation: ['pineapple, raw'], portions: [['1 rodaja', 80]] },
  { key: 'arandanos', name: 'Arándanos', category: 'fruits', tags: [], state: 'raw', ciqual: ['myrtille', 'crue'], usda: ['blueberries, raw'], usdaFoundation: ['blueberries, raw'], portions: [['1 puñado', 75]] },
  { key: 'limon', name: 'Limón (zumo)', category: 'fruits', tags: [], state: 'raw', ciqual: ['citron, jus'], usda: ['lemon juice, raw'], portions: [['1 cucharada', 15]] },
  { key: 'zumo-naranja', name: 'Zumo de naranja natural', category: 'beverages', tags: [], state: 'raw', ciqual: ["jus d'orange", 'maison'], usda: ['orange juice, raw'], portions: [['1 vaso', 200]], base: '100ml', densityGPerMl: 1.04 },
  { key: 'datiles', name: 'Dátiles', category: 'fruits', tags: [], state: 'raw', ciqual: ['datte', 'pulpe et peau'], usda: ['dates, medjool'], portions: [['1 dátil', 24]] },
  { key: 'pasas', name: 'Uvas pasas', category: 'fruits', tags: [], state: 'processed', ciqual: ['raisin sec'], usda: ['raisins, dark, seedless'], usdaFoundation: ['raisins, dark, seedless'], portions: [['1 puñado', 30]] },

  // Frutos secos y semillas
  { key: 'almendras', name: 'Almendras', category: 'nuts_seeds', tags: ['nuts'], state: 'raw', ciqual: ['amande', 'avec peau'], usda: ['nuts, almonds'], usdaFoundation: ['nuts, almonds, whole, raw'], not: ['oil', 'roasted', 'blanched', 'butter', 'paste'], portions: [['1 puñado', 30]] },
  { key: 'nueces', name: 'Nueces', category: 'nuts_seeds', tags: ['nuts'], state: 'raw', ciqual: ['noix, séchée'], usda: ['nuts, walnuts, english'], usdaFoundation: ['nuts, walnuts, english, halves, raw'], portions: [['1 puñado', 30]] },
  { key: 'avellanas', name: 'Avellanas', category: 'nuts_seeds', tags: ['nuts'], state: 'raw', ciqual: ['noisette'], usda: ['nuts, hazelnuts or filberts'], usdaFoundation: ['nuts, hazelnuts or filberts, raw'], not: ['blanched', 'roasted', 'oil'], portions: [['1 puñado', 30]] },
  { key: 'cacahuetes', name: 'Cacahuetes', category: 'nuts_seeds', tags: ['peanut'], state: 'raw', ciqual: ['cacahuète', 'grillée'], usda: ['peanuts, all types, dry-roasted, without salt'], portions: [['1 puñado', 30]] },
  { key: 'crema-cacahuete', name: 'Crema de cacahuete', category: 'nuts_seeds', tags: ['peanut'], state: 'processed', ciqual: ['beurre de cacahuète'], usda: ['peanut butter, smooth style, without salt'], portions: [['1 cucharada', 16]] },
  { key: 'pipas-girasol', name: 'Pipas de girasol peladas', category: 'nuts_seeds', tags: [], state: 'raw', ciqual: ['graine de tournesol'], usda: ['seeds, sunflower seed kernels, dried'], usdaFoundation: ['seeds, sunflower seed, kernel, raw'], portions: [['1 puñado', 25]] },
  { key: 'semillas-chia', name: 'Semillas de chía', category: 'nuts_seeds', tags: [], state: 'raw', ciqual: ['chia'], usda: ['seeds, chia seeds, dried'], usdaFoundation: ['chia seeds, dry, raw'], portions: [['1 cucharada', 12]] },
  { key: 'semillas-lino', name: 'Semillas de lino', category: 'nuts_seeds', tags: [], state: 'raw', ciqual: ['graine de lin'], usda: ['seeds, flaxseed'], usdaFoundation: ['flaxseed, ground'], portions: [['1 cucharada', 10]] },
  { key: 'pistachos', name: 'Pistachos', category: 'nuts_seeds', tags: ['nuts'], state: 'raw', ciqual: ['pistache', 'grillée'], usda: ['nuts, pistachio nuts, dry roasted, without salt'], portions: [['1 puñado', 30]] },

  // Lácteos
  { key: 'leche-entera', name: 'Leche entera', category: 'dairy', tags: [...A, 'dairy', 'lactose'], state: 'processed', ciqual: ['lait entier', 'pasteurisé'], usda: ['milk, whole, 3.25% milkfat, with added vitamin d'], usdaFoundation: ['milk, whole, 3.25% milkfat, with added vitamin d'], portions: [['1 vaso', 250], ['1 taza', 200]], base: '100ml', densityGPerMl: 1.03 },
  { key: 'leche-semidesnatada', name: 'Leche semidesnatada', category: 'dairy', tags: [...A, 'dairy', 'lactose'], state: 'processed', ciqual: ['lait demi-écrémé', 'pasteurisé'], usda: ['milk, reduced fat, fluid, 2% milkfat, with added vitamin a and vitamin d'], usdaFoundation: ['milk, reduced fat, fluid, 2% milkfat'], portions: [['1 vaso', 250], ['1 taza', 200]], base: '100ml', densityGPerMl: 1.03 },
  { key: 'leche-desnatada', name: 'Leche desnatada', category: 'dairy', tags: [...A, 'dairy', 'lactose'], state: 'processed', ciqual: ['lait écrémé', 'pasteurisé'], usda: ['milk, nonfat, fluid, with added vitamin a and vitamin d'], usdaFoundation: ['milk, nonfat, fluid'], portions: [['1 vaso', 250]], base: '100ml', densityGPerMl: 1.035 },
  { key: 'yogur-natural', name: 'Yogur natural', category: 'dairy', tags: [...A, 'dairy', 'lactose'], state: 'processed', ciqual: ['yaourt', 'nature'], usda: ['yogurt, plain, whole milk'], usdaFoundation: ['yogurt, plain, whole milk'], portions: [['1 yogur', 125]] },
  { key: 'yogur-griego', name: 'Yogur griego', category: 'dairy', tags: [...A, 'dairy', 'lactose'], state: 'processed', ciqual: ['yaourt à la grecque', 'nature'], usda: ['yogurt, greek, plain, whole milk'], usdaFoundation: ['yogurt, greek, plain, whole milk'], portions: [['1 yogur', 125]] },
  { key: 'queso-fresco', name: 'Queso fresco', synonyms: ['queso de Burgos'], category: 'dairy', tags: [...A, 'dairy', 'lactose'], state: 'processed', ciqual: ['fromage frais', 'nature'], usda: ['cheese, cottage, creamed, large or small curd'], usdaFoundation: ['cottage cheese, full fat, large or small curd'], portions: [['1 tarrina', 75]] },
  { key: 'queso-parmesano', name: 'Queso parmesano', synonyms: ['queso curado'], category: 'dairy', tags: [...A, 'dairy'], state: 'processed', ciqual: ['comté'], usda: ['cheese, parmesan, hard'], portions: [['1 loncha', 20]] },
  { key: 'queso-mozzarella', name: 'Mozzarella', category: 'dairy', tags: [...A, 'dairy', 'lactose'], state: 'processed', ciqual: ['mozzarella au lait de vache'], usda: ['cheese, mozzarella, whole milk'], portions: [['1 bola', 125]] },
  { key: 'requeson', name: 'Requesón', category: 'dairy', tags: [...A, 'dairy', 'lactose'], state: 'processed', ciqual: ['ricotta'], usda: ['cheese, ricotta, whole milk'], usdaFoundation: ['cheese, ricotta, whole milk'], portions: [['1 ración', 60]] },
  { key: 'kefir', name: 'Kéfir', category: 'dairy', tags: [...A, 'dairy'], state: 'processed', ciqual: ['kéfir'], usda: ['kefir, lowfat, plain'], portions: [['1 vaso', 200]] },
  { key: 'mantequilla', name: 'Mantequilla', category: 'fats_oils', tags: [...A, 'dairy'], state: 'processed', ciqual: ['beurre doux'], usda: ['butter, without salt'], usdaFoundation: ['butter, stick, unsalted'], portions: [['1 porción', 10]] },

  // Huevos
  { key: 'huevo', name: 'Huevo de gallina', category: 'eggs', tags: [...A, 'egg'], state: 'raw', ciqual: ['oeuf, cru'], usda: ['egg, whole, raw, fresh'], usdaFoundation: ['eggs, grade a, large, egg whole'], portions: [['1 huevo mediano', 55], ['1 huevo grande', 63]] },
  { key: 'huevo-cocido', name: 'Huevo cocido', category: 'eggs', tags: [...A, 'egg'], state: 'cooked', ciqual: ['oeuf, dur'], usda: ['egg, whole, cooked, hard-boiled'], portions: [['1 huevo mediano', 50]] },
  { key: 'clara-huevo', name: 'Clara de huevo', category: 'eggs', tags: [...A, 'egg'], state: 'raw', ciqual: ["blanc d'oeuf, cru"], usda: ['egg, white, raw, fresh'], usdaFoundation: ['eggs, grade a, large, egg white'], portions: [['1 clara', 33]] },
  { key: 'tortilla-francesa', name: 'Tortilla francesa', category: 'eggs', tags: [...A, 'egg'], state: 'cooked', ciqual: ['omelette', 'nature'], usda: ['egg, whole, cooked, omelet'], portions: [['1 tortilla (2 huevos)', 110]] },

  // Carnes
  { key: 'pechuga-pollo', name: 'Pechuga de pollo a la plancha', category: 'meat', tags: [...A, 'meat'], state: 'cooked', ciqual: ['poulet, filet', 'cuit'], usda: ['chicken, broilers or fryers, breast, meat only, cooked, roasted'], portions: [['1 filete', 120]] },
  { key: 'muslo-pollo', name: 'Muslo de pollo asado', category: 'meat', tags: [...A, 'meat'], state: 'cooked', ciqual: ['poulet, cuisse', 'rôtie'], usda: ['chicken, broilers or fryers, thigh, meat only, cooked, roasted'], portions: [['1 muslo', 100]] },
  { key: 'pavo', name: 'Pechuga de pavo', category: 'meat', tags: [...A, 'meat'], state: 'cooked', ciqual: ['dinde, escalope', 'cuite'], usda: ['turkey, whole, meat only, cooked, roasted'], not: ['added solution'], portions: [['1 filete', 120]] },
  { key: 'ternera-filete', name: 'Filete de ternera a la plancha', category: 'meat', tags: [...A, 'meat', 'red_meat'], state: 'cooked', ciqual: ['boeuf, steak', 'grillé'], usda: ['beef, top sirloin, steak', 'separable lean only', 'cooked, broiled'], portions: [['1 filete', 120]] },
  { key: 'carne-picada', name: 'Carne picada de vacuno cocinada', category: 'meat', tags: [...A, 'meat', 'red_meat'], state: 'cooked', ciqual: ['boeuf, haché, 15% mg, cuit'], usda: ['beef, ground, 85% lean meat / 15% fat, patty, cooked, broiled'], portions: [['1 ración', 120]] },
  { key: 'lomo-cerdo', name: 'Lomo de cerdo a la plancha', category: 'meat', tags: [...A, 'meat', 'red_meat'], state: 'cooked', ciqual: ['porc, filet mignon', 'cuit'], usda: ['pork, fresh, loin, tenderloin, separable lean only, cooked, roasted'], portions: [['1 filete', 120]] },
  { key: 'cordero', name: 'Chuleta de cordero', category: 'meat', tags: [...A, 'meat', 'red_meat'], state: 'cooked', ciqual: ['agneau, côtelette, grillée'], usda: ['lamb', 'loin', 'separable lean only', 'cooked, broiled'], portions: [['1 chuleta', 70]] },
  { key: 'conejo', name: 'Conejo guisado', category: 'meat', tags: [...A, 'meat'], state: 'cooked', ciqual: ['lapin', 'cuit'], usda: ['game meat, rabbit, domesticated, composite of cuts, cooked, stewed'], portions: [['1 ración', 150]] },
  { key: 'jamon-serrano', name: 'Jamón serrano', category: 'meat', tags: [...A, 'meat', 'red_meat', 'processed_meat'], state: 'processed', ciqual: ['jambon cru'], usda: ['pork, cured, ham, center slice, country-style, separable lean only, raw'], portions: [['1 loncha', 15]] },
  { key: 'jamon-cocido', name: 'Jamón cocido', synonyms: ['jamón york'], category: 'meat', tags: [...A, 'meat', 'processed_meat'], state: 'processed', ciqual: ['jambon cuit, supérieur'], usda: ['ham, sliced, regular'], portions: [['1 loncha', 20]] },
  { key: 'pavo-fiambre', name: 'Fiambre de pavo', category: 'meat', tags: [...A, 'meat', 'processed_meat'], state: 'processed', ciqual: ['blanc de dinde'], usda: ['turkey breast, sliced, prepackaged'], portions: [['1 loncha', 15]] },
  { key: 'chorizo', name: 'Chorizo', category: 'meat', tags: [...A, 'meat', 'red_meat', 'processed_meat'], state: 'processed', ciqual: ['chorizo'], portions: [['1 loncha', 8]] },
  { key: 'higado-ternera', name: 'Hígado de ternera', category: 'meat', tags: [...A, 'meat', 'red_meat'], state: 'cooked', ciqual: ['foie, veau', 'cuit'], usda: ['beef, variety meats and by-products, liver, cooked, pan-fried'], portions: [['1 filete', 100]] },

  // Pescados y mariscos
  { key: 'salmon', name: 'Salmón', category: 'fish_seafood', tags: [...A, 'fish'], state: 'cooked', ciqual: ['saumon', 'cuit à la vapeur'], usda: ['fish, salmon, atlantic, farmed, cooked, dry heat'], portions: [['1 filete', 150]] },
  { key: 'merluza', name: 'Merluza', category: 'fish_seafood', tags: [...A, 'fish'], state: 'cooked', ciqual: ['merlu', 'cuit'], usda: ['fish, whiting, mixed species, cooked, dry heat'], portions: [['1 filete', 150]] },
  { key: 'bacalao', name: 'Bacalao fresco', category: 'fish_seafood', tags: [...A, 'fish'], state: 'cooked', ciqual: ['cabillaud', 'cuit à la vapeur'], usda: ['fish, cod, atlantic, cooked, dry heat'], portions: [['1 filete', 150]] },
  { key: 'atun-lata-natural', name: 'Atún en lata al natural', category: 'fish_seafood', tags: [...A, 'fish'], state: 'processed', ciqual: ['thon', 'au naturel', 'appertisé'], usda: ['fish, tuna, light, canned in water, drained solids'], usdaFoundation: ['fish, tuna, light, canned in water, drained solids'], not: ['without salt'], portions: [['1 lata', 56]] },
  { key: 'atun-lata-aceite', name: 'Atún en lata en aceite', category: 'fish_seafood', tags: [...A, 'fish'], state: 'processed', ciqual: ['thon', "à l'huile", 'appertisé'], usda: ['fish, tuna, light, canned in oil, drained solids'], not: ['without salt'], portions: [['1 lata', 56]] },
  { key: 'sardinas-lata', name: 'Sardinas en aceite', category: 'fish_seafood', tags: [...A, 'fish'], state: 'processed', ciqual: ['sardine', "à l'huile", 'appertisée'], usda: ['fish, sardine, atlantic, canned in oil, drained solids with bone'], portions: [['1 lata', 85]] },
  { key: 'caballa', name: 'Caballa', category: 'fish_seafood', tags: [...A, 'fish'], state: 'cooked', ciqual: ['maquereau', 'cuit'], usda: ['fish, mackerel, atlantic, cooked, dry heat'], portions: [['1 filete', 120]] },
  { key: 'boqueron', name: 'Boquerones', synonyms: ['anchoas frescas'], category: 'fish_seafood', tags: [...A, 'fish'], state: 'raw', ciqual: ['anchois', 'cru'], usda: ['fish, anchovy, european, raw'], portions: [['1 ración', 100]] },
  { key: 'gambas', name: 'Gambas', synonyms: ['langostinos'], category: 'fish_seafood', tags: [...A, 'seafood'], state: 'cooked', ciqual: ['crevette', 'cuite'], usda: ['crustaceans, shrimp, cooked'], portions: [['1 ración', 100]] },
  { key: 'mejillones', name: 'Mejillones', category: 'fish_seafood', tags: [...A, 'seafood'], state: 'cooked', ciqual: ['moule', 'cuite'], usda: ['mollusks, mussel, blue, cooked, moist heat'], portions: [['1 ración', 100]] },
  { key: 'calamar', name: 'Calamar', category: 'fish_seafood', tags: [...A, 'seafood'], state: 'raw', ciqual: ['calmar', 'cru'], usda: ['mollusks, squid, mixed species, raw'], portions: [['1 ración', 120]] },
  { key: 'pulpo', name: 'Pulpo cocido', category: 'fish_seafood', tags: [...A, 'seafood'], state: 'cooked', ciqual: ['poulpe', 'cuit'], usda: ['mollusks, octopus, common, cooked, moist heat'], portions: [['1 ración', 120]] },

  // Aceites y grasas
  { key: 'aceite-oliva', name: 'Aceite de oliva virgen extra', category: 'fats_oils', tags: ['olive_oil'], state: 'processed', ciqual: ["huile d'olive vierge extra"], usda: ['oil, olive, salad or cooking'], usdaFoundation: ['oil, olive, extra virgin'], portions: [['1 cucharada', 10], ['1 cucharadita', 4]] },
  { key: 'aceite-girasol', name: 'Aceite de girasol', category: 'fats_oils', tags: [], state: 'processed', ciqual: ['huile de tournesol'], usda: ['oil, sunflower, linoleic'], usdaFoundation: ['oil, sunflower'], portions: [['1 cucharada', 10]] },
  { key: 'aceitunas', name: 'Aceitunas verdes', category: 'fats_oils', tags: [], state: 'processed', ciqual: ['olive verte', 'saumure'], usda: ['olives, pickled, canned or bottled, green'], portions: [['10 aceitunas', 35]] },
  { key: 'mayonesa', name: 'Mayonesa', category: 'fats_oils', tags: ['egg', 'animal'], state: 'processed', ciqual: ['mayonnaise'], usda: ['salad dressing, mayonnaise, regular'], usdaFoundation: ['mayonnaise, regular'], portions: [['1 cucharada', 15]] },

  // Dulces y otros
  { key: 'azucar', name: 'Azúcar blanco', category: 'sweets', tags: [], state: 'processed', ciqual: ['sucre blanc'], usda: ['sugars, granulated'], usdaFoundation: ['sugars, granulated'], portions: [['1 cucharadita', 5], ['1 sobre', 8]] },
  { key: 'miel', name: 'Miel', category: 'sweets', tags: ['honey'], state: 'processed', ciqual: ['miel'], usda: ['honey'], portions: [['1 cucharada', 20]] },
  { key: 'chocolate-negro', name: 'Chocolate negro 70-85 %', category: 'sweets', tags: [], state: 'processed', ciqual: ['chocolat noir à 70% de cacao'], usda: ['chocolate, dark, 70-85% cacao solids'], portions: [['1 onza', 10]] },
  { key: 'chocolate-leche', name: 'Chocolate con leche', category: 'sweets', tags: ['dairy', 'animal', 'lactose'], state: 'processed', ciqual: ['chocolat au lait'], usda: ['candies, milk chocolate'], portions: [['1 onza', 10]] },
  { key: 'galletas-maria', name: 'Galletas tipo María', category: 'sweets', tags: ['refined_grain', 'gluten', 'ultra_processed'], state: 'processed', ciqual: ['biscuit sec', 'petit beurre'], usda: ['cookies, butter, commercially prepared'], portions: [['1 galleta', 6]] },
  { key: 'mermelada', name: 'Mermelada', category: 'sweets', tags: [], state: 'processed', ciqual: ['confiture', 'tout type'], usda: ['jams and preserves'], portions: [['1 cucharada', 20]] },
  { key: 'cacao-polvo', name: 'Cacao en polvo azucarado', category: 'sweets', tags: ['ultra_processed'], state: 'processed', ciqual: ['poudre cacaotée', 'sucrée'], usda: ['cocoa mix, powder'], portions: [['1 cucharada', 10]] },
  { key: 'helado', name: 'Helado de vainilla', category: 'sweets', tags: ['dairy', 'animal', 'lactose', 'ultra_processed'], state: 'processed', ciqual: ['glace', 'vanille'], usda: ['ice creams, vanilla'], portions: [['1 bola', 50]] },

  // Bebidas
  { key: 'agua', name: 'Agua', category: 'beverages', tags: [], state: 'raw', ciqual: ['eau du robinet'], usda: ['water, tap, drinking'], portions: [['1 vaso', 200]], base: '100ml', densityGPerMl: 1 },
  { key: 'cafe', name: 'Café solo', category: 'beverages', tags: [], state: 'processed', ciqual: ['café, expresso', 'non sucré'], usda: ['beverages, coffee, brewed, espresso, restaurant-prepared'], portions: [['1 taza', 30]], base: '100ml', densityGPerMl: 1 },
  { key: 'te', name: 'Té', category: 'beverages', tags: [], state: 'processed', ciqual: ['thé infusé', 'non sucré'], usda: ['beverages, tea, black, brewed, prepared with tap water'], portions: [['1 taza', 200]], base: '100ml', densityGPerMl: 1 },
  { key: 'cerveza', name: 'Cerveza', category: 'beverages', tags: ['alcoholic', 'gluten'], state: 'processed', ciqual: ['bière', '4-5° alcool'], usda: ['alcoholic beverage, beer, regular, all'], portions: [['1 caña', 200], ['1 tercio', 330]], base: '100ml', densityGPerMl: 1.01 },
  { key: 'vino-tinto', name: 'Vino tinto', category: 'beverages', tags: ['alcoholic'], state: 'processed', ciqual: ['vin rouge'], usda: ['alcoholic beverage, wine, table, red'], portions: [['1 copa', 150]], base: '100ml', densityGPerMl: 0.99 },
  { key: 'refresco-cola', name: 'Refresco de cola', category: 'beverages', tags: ['ultra_processed'], state: 'processed', ciqual: ['cola', 'sucré'], usda: ['beverages, carbonated, cola, regular'], not: ['caffeine-free'], portions: [['1 lata', 330]], base: '100ml', densityGPerMl: 1.04 },

  // Platos preparados habituales
  { key: 'gazpacho', name: 'Gazpacho', category: 'prepared', tags: [], state: 'processed', ciqual: ['gaspacho'], usda: ['soup, gazpacho'], portions: [['1 vaso', 250]], base: '100ml', densityGPerMl: 1.02 },
  { key: 'tortilla-patatas', name: 'Tortilla de patatas', category: 'prepared', tags: ['animal', 'egg'], state: 'cooked', ciqual: ['omelette', 'pommes de terre'], usda: ['spanish omelet'], portions: [['1 pincho', 100]] },
  { key: 'pizza', name: 'Pizza margarita', category: 'prepared', tags: ['dairy', 'animal', 'gluten', 'refined_grain', 'ultra_processed'], state: 'cooked', ciqual: ['pizza', 'fromage'], usda: ['pizza, cheese topping, regular crust, frozen, cooked'], portions: [['1 porción', 110]] },
];
