/* =========================================================
   SE1 — данные товаров
   Чтобы поменять товар — просто отредактируй объект ниже.

   Поля:
   id          — уникальный ключ (латиница, без пробелов)
   name        — название (одинаковое на обоих языках)
   sku         — артикул (SE1-001 … SE1-016)
   material    — состав и плотность ткани { en, ru }
   category    — 'zip' | 'hoodie' | 'jeans' | 'top'  (для фильтров)
   type        — необязательно: тип вещи для подписи, если он отличается от category
                 (например 'umbrella'). Подпись берётся из i18n: type.<type>
   color       — цвет вещи (HEX) — для кружка цвета в карточке
   colorName   — название цвета { en, ru }
   price       — цена в фунтах (число). В рублях считается автоматически (main.js → toRub)
   sizes       — доступные размеры
   image       — путь к фото товара (assets/products/…). Фото вертикальные 4:5.
                 Чтобы заменить фото — положи новый файл и поменяй путь.
   description — короткое описание { en, ru }
   ========================================================= */

window.SE1_PRODUCTS = [
  /* ---------- Зипки ---------- */
  {
    id: 'fog-zip',
    name: 'Fog Zip',
    sku: 'SE1-001',
    material: { en: '100% cotton, 450 gsm', ru: '100% хлопок, 450 г/м²' },
    category: 'zip',
    color: '#8D9099',
    colorName: { en: 'Grey melange', ru: 'Серый меланж' },
    price: 120,
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
    image: 'assets/products/01-fog-zip.webp',
    description: {
      en: 'Heavyweight loopback zip hoodie with a dropped shoulder.',
      ru: 'Плотная зипка из петельного футера со спущенным плечом.'
    }
  },
  {
    id: 'night-shift-zip',
    name: 'Night Shift Zip',
    sku: 'SE1-002',
    material: { en: '100% cotton, 470 gsm', ru: '100% хлопок, 470 г/м²' },
    category: 'zip',
    color: '#18181B',
    colorName: { en: 'Black', ru: 'Чёрный' },
    price: 125,
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
    image: 'assets/products/02-night-shift-zip.webp',
    description: {
      en: 'Jet black zip hoodie with tonal hardware. Built for late hours.',
      ru: 'Угольно-чёрная зипка с фурнитурой в тон. Для поздних смен.'
    }
  },
  {
    id: 'thames-zip',
    name: 'Thames Zip',
    sku: 'SE1-003',
    material: { en: '100% cotton, 450 gsm', ru: '100% хлопок, 450 г/м²' },
    category: 'zip',
    color: '#3B4A63',
    colorName: { en: 'Steel blue', ru: 'Стальной синий' },
    price: 120,
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
    image: 'assets/products/03-thames-zip.webp',
    description: {
      en: 'The colour of the river at 6 am. Brushed inside, boxy fit.',
      ru: 'Цвет Темзы в шесть утра. Начёс внутри, свободный крой.'
    }
  },
  {
    id: 'brick-lane-zip',
    name: 'Brick Lane Zip',
    sku: 'SE1-004',
    material: { en: '100% cotton, 480 gsm', ru: '100% хлопок, 480 г/м²' },
    category: 'zip',
    color: '#343539',
    colorName: { en: 'Graphite', ru: 'Графит' },
    price: 135,
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
    image: 'assets/products/04-brick-lane-zip.webp',
    description: {
      en: 'Two-way zip, oversized hood, heavy 480 gsm fleece.',
      ru: 'Двойная молния, объёмный капюшон, плотный флис 480 gsm.'
    }
  },

  /* ---------- Худи ---------- */
  {
    id: 'overcast-hoodie',
    name: 'Overcast Hoodie',
    sku: 'SE1-005',
    material: { en: '100% cotton, 450 gsm', ru: '100% хлопок, 450 г/м²' },
    category: 'hoodie',
    color: '#6E7076',
    colorName: { en: 'Ash', ru: 'Пепельный' },
    price: 110,
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
    image: 'assets/products/05-overcast-hoodie.webp',
    description: {
      en: 'Washed ash hoodie with a soft, lived-in hand.',
      ru: 'Пепельное худи с эффектом стирки — мягкое, будто носишь его не первый год.'
    }
  },
  {
    id: 'southwark-hoodie',
    name: 'Southwark Hoodie',
    sku: 'SE1-006',
    material: { en: '100% cotton, 500 gsm', ru: '100% хлопок, 500 г/м²' },
    category: 'hoodie',
    color: '#1B1B1E',
    colorName: { en: 'Black', ru: 'Чёрный' },
    price: 115,
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
    image: 'assets/products/06-southwark-hoodie.webp',
    description: {
      en: 'Our signature: dense 500 gsm cotton that holds its shape.',
      ru: 'Наша классика: плотный хлопок 500 gsm, который отлично держит форму.'
    }
  },
  {
    id: 'drizzle-hoodie',
    name: 'Drizzle Hoodie',
    sku: 'SE1-007',
    material: { en: '100% cotton, 460 gsm', ru: '100% хлопок, 460 г/м²' },
    category: 'hoodie',
    color: '#D9D2C8',
    colorName: { en: 'Off-white', ru: 'Молочный' },
    price: 110,
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
    image: 'assets/products/07-drizzle-hoodie.webp',
    description: {
      en: 'Off-white garment-dyed hoodie. The only light thing we make.',
      ru: 'Молочное худи, окрашенное уже после пошива. Единственная светлая вещь в коллекции.'
    }
  },
  {
    id: 'blackout-hoodie',
    name: 'Blackout Hoodie',
    sku: 'SE1-008',
    material: { en: '100% cotton, 500 gsm', ru: '100% хлопок, 500 г/м²' },
    category: 'hoodie',
    color: '#3B3D40',
    colorName: { en: 'Graphite', ru: 'Графит' },
    price: 130,
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
    image: 'assets/products/08-blackout-hoodie.webp',
    description: {
      en: 'High funnel neck that covers the chin. Hood stays up in the wind.',
      ru: 'Высокий ворот закрывает подбородок, капюшон не слетает на ветру.'
    }
  },

  /* ---------- Джинсы ---------- */
  {
    id: 'bermondsey-baggy',
    name: 'Bermondsey Baggy',
    sku: 'SE1-009',
    material: { en: '100% cotton denim, 14 oz', ru: '100% хлопковый деним, 14 oz' },
    category: 'jeans',
    color: '#1E212B',
    colorName: { en: 'Dark raw denim', ru: 'Тёмный деним' },
    price: 140,
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
    image: 'assets/products/09-bermondsey-baggy.webp',
    description: {
      en: 'Unwashed 14 oz denim, baggy leg, worn with a deep cuff.',
      ru: 'Сырой деним 14 oz и мешковатый крой. Носить с глубоким подворотом.'
    }
  },
  {
    id: 'elephant-wide',
    name: 'Elephant Wide',
    sku: 'SE1-010',
    material: { en: '100% cotton denim, 14 oz', ru: '100% хлопковый деним, 14 oz' },
    category: 'jeans',
    color: '#29292B',
    colorName: { en: 'Black', ru: 'Чёрный' },
    price: 145,
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
    image: 'assets/products/10-elephant-wide.webp',
    description: {
      en: 'Extra-wide black jeans that stack over trainers.',
      ru: 'Очень широкие чёрные джинсы, ложатся складками на кроссовки.'
    }
  },
  {
    id: 'borough-carpenter',
    name: 'Borough Carpenter',
    sku: 'SE1-011',
    material: { en: '100% cotton denim, 14 oz', ru: '100% хлопковый деним, 14 oz' },
    category: 'jeans',
    color: '#5A5A5C',
    colorName: { en: 'Washed grey', ru: 'Серый варёный' },
    price: 150,
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
    image: 'assets/products/11-borough-carpenter.webp',
    description: {
      en: 'Stone-washed carpenter jeans with hammer loop and tool pocket.',
      ru: 'Варёные карпентеры со шлёвкой под молоток и карманом для инструментов.'
    }
  },
  {
    id: 'tower-loose',
    name: 'Tower Loose',
    sku: 'SE1-012',
    material: { en: '100% cotton denim, 14 oz', ru: '100% хлопковый деним, 14 oz' },
    category: 'jeans',
    color: '#8EA3BA',
    colorName: { en: 'Light blue', ru: 'Светло-голубой' },
    price: 135,
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
    image: 'assets/products/12-tower-loose.webp',
    description: {
      en: 'Light blue loose-fit jeans, faded like an overcast sky.',
      ru: 'Свободные светло-голубые джинсы, выцветшие до цвета пасмурного неба.'
    }
  },

  /* ---------- Верх и аксессуары ---------- */
  {
    id: 'savile-coat',
    name: 'Savile Coat',
    sku: 'SE1-013',
    material: { en: '80% wool, 20% polyamide', ru: '80% шерсть, 20% полиамид' },
    category: 'top',
    color: '#2A2C2F',
    colorName: { en: 'Graphite', ru: 'Графит' },
    price: 320,
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
    image: 'assets/products/13-savile-coat.webp',
    description: {
      en: 'Oversized wool overcoat. Tailoring heritage, street proportions.',
      ru: 'Шерстяное оверсайз-пальто: классический крой, уличные пропорции.'
    }
  },
  {
    id: 'mist-trench',
    name: 'Mist Trench',
    sku: 'SE1-014',
    material: { en: 'Water-repellent cotton gabardine', ru: 'Водоотталкивающий хлопковый габардин' },
    category: 'top',
    color: '#3E3D42',
    colorName: { en: 'Graphite', ru: 'Графит' },
    price: 280,
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
    image: 'assets/products/14-mist-trench.webp',
    featured: true,
    specs: {
      en: ['Water-repellent cotton gabardine', 'Dropped shoulder, oversized fit', 'Storm flap & throat latch', 'Detachable belt', 'Below-the-knee length'],
      ru: ['Водоотталкивающий хлопковый габардин', 'Спущенное плечо, оверсайз', 'Штормовая кокетка и ремешок у ворота', 'Съёмный пояс', 'Длина ниже колена']
    },
    description: {
      en: 'A classic trench cut big and long, for walking through the rain.',
      ru: 'Классический тренч, только длиннее и свободнее — чтобы гулять под дождём.'
    }
  },
  {
    id: 'waterloo-umbrella',
    name: 'Waterloo Umbrella',
    sku: 'SE1-015',
    material: { en: 'Polyester canopy, steel frame', ru: 'Купол из полиэстера, стальной каркас' },
    category: 'top',
    type: 'umbrella',
    color: '#1A1B1E',
    colorName: { en: 'Black', ru: 'Чёрный' },
    price: 60,
    sizes: ['OS'],
    image: 'assets/products/15-waterloo-umbrella.webp',
    description: {
      en: 'Black walking-stick umbrella with an embossed SE1 handle.',
      ru: 'Чёрный зонт-трость с тиснёным лого SE1 на ручке.'
    }
  },
  {
    id: 'bridge-half-zip',
    name: 'Bridge Half-Zip',
    sku: 'SE1-016',
    material: { en: '70% wool, 30% alpaca', ru: '70% шерсть, 30% альпака' },
    category: 'top',
    color: '#5A5A5C',
    colorName: { en: 'Grey', ru: 'Серый' },
    price: 150,
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
    image: 'assets/products/16-bridge-half-zip.webp',
    description: {
      en: 'Chunky cable-knit half-zip in a soft wool blend.',
      ru: 'Объёмный вязаный полузип с косами, из мягкой шерстяной пряжи.'
    }
  }
];

/* =========================================================
   ЛУКБУК «Streets of SE1» — кадры с «камер наблюдения»
   product — id товара: его фото обрабатывается «под камеру наблюдения».
   Когда появятся отдельные фото образов, добавь поле image с путём к файлу
   (файл должен реально лежать в assets/).
   ========================================================= */
window.SE1_LOOKS = [
  { cam: 'CAM 03', time: '23:47', place: 'BOROUGH HIGH ST',   product: 'savile-coat' },
  { cam: 'CAM 07', time: '00:12', place: 'BERMONDSEY ST',     product: 'night-shift-zip' },
  { cam: 'CAM 01', time: '01:36', place: 'SOUTHWARK BRIDGE',  product: 'mist-trench' },
  { cam: 'CAM 11', time: '02:05', place: 'ELEPHANT & CASTLE', product: 'blackout-hoodie' },
  { cam: 'CAM 04', time: '03:58', place: 'THE CUT, WATERLOO', product: 'bridge-half-zip' },
  { cam: 'CAM 09', time: '05:21', place: 'TOOLEY ST',         product: 'fog-zip' }
];

/* =========================================================
   РАЗМЕРНАЯ СЕТКА (унисекс, замеры изделия в сантиметрах)
   ========================================================= */
window.SE1_SIZES = {
  tops: [   // грудь (обхват изделия), длина по спинке, рукав от плеча
    { size: 'XS',  chest: 116, length: 70, sleeve: 60 },
    { size: 'S',   chest: 122, length: 72, sleeve: 61 },
    { size: 'M',   chest: 128, length: 74, sleeve: 62 },
    { size: 'L',   chest: 134, length: 76, sleeve: 63 },
    { size: 'XL',  chest: 140, length: 78, sleeve: 64 },
    { size: 'XXL', chest: 146, length: 80, sleeve: 65 }
  ],
  jeans: [  // талия (обхват), длина по внешнему шву
    { size: 'XS',  waist: 72,  length: 100 },
    { size: 'S',   waist: 78,  length: 102 },
    { size: 'M',   waist: 84,  length: 104 },
    { size: 'L',   waist: 90,  length: 106 },
    { size: 'XL',  waist: 96,  length: 108 },
    { size: 'XXL', waist: 102, length: 110 }
  ]
};
