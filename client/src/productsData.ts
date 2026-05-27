export interface IProduct {
  id?: string;
  sku: string; // Артикул
  name: string; // Название
  price_per_item: number; // Цена за 1 шт (с НДС)
  price_per_pack: number; // Цена за упаковку (с НДС)
  pack_quantity: number; // Кол-во в упаковке
  description: string; // Описание
  specifications: {
    color?: string;
    fabric?: string; // Ткань
    lining?: string; // Подкладка
    insulation?: string; // Утеплитель
    density?: string; // Плотность
    weight_un?: number; // Вес ед. (кг)
    volume_un?: number; // Объем ед. (м3)
    size?: string;
  };
  certificate_url: string | null; // Ссылка на будущий сертификат
  image_url: string | null; // Ссылка на фото товара
}

export const b2bCatalog: IProduct[] = [
  {
    sku: "0001",
    name: "Подшлемник на двойном ватине",
    price_per_item: 1.85,
    price_per_pack: 185.00,
    pack_quantity: 100,
    description: "Классическая модель подшлемника, предназначена для защиты головы. Размер регулируется шнуровкой на затылочной части подшлемника. Шлейф согревает шею и защищает от скатывающихся за воротник капель.",
    specifications: {
      color: "черный",
      fabric: "диагональ (100% хлопок)",
      density: "210 г/м2",
      lining: "бязь",
      insulation: "двухслойный ватин (плотность 280 г/м2)",
      weight_un: 0.5,
      volume_un: 0.0012
    },
    certificate_url: null,
    image_url: null
  },
  {
    sku: "0002",
    name: "Подшлемник на тройном ватине",
    price_per_item: 1.94,
    price_per_pack: 194.00,
    pack_quantity: 100,
    description: "Классическая модель подшлемника, предназначена для защиты головы. Размер регулируется шнуровкой на затылочной части подшлемника. Шлейф согревает шею и защищает от скатывающихся за воротник капель.",
    specifications: {
      color: "черный",
      fabric: "диагональ (100% хлопок)",
      density: "210 г/м2",
      lining: "бязь",
      insulation: "трёхслойный ватин (плотность 280 г/м2)",
      weight_un: 0.5,
      volume_un: 0.0012
    },
    certificate_url: null,
    image_url: null
  },
  {
    sku: "0003",
    name: "Подшлемник однослойный",
    price_per_item: 1.75,
    price_per_pack: 175.00,
    pack_quantity: 100,
    description: "Классическая модель подшлемника, предназначена для защиты головы. Размер регулируется шнуровкой на затылочной части подшлемника. Шлейф согревает шею и защищает от скатывающихся за воротник капель.",
    specifications: {
      color: "черный",
      fabric: "диагональ (100% хлопок)",
      density: "210 г/м2",
      lining: "бязь",
      insulation: "один слой ватина (плотность 280 г/м2)",
      weight_un: 0.5,
      volume_un: 0.0012
    },
    certificate_url: null,
    image_url: null
  },
  {
    sku: "0004",
    name: "Подшлемник летний",
    price_per_item: 0.85,
    price_per_pack: 170.00,
    pack_quantity: 200,
    description: "Классическая модель подшлемника, предназначена для защиты головы. Размер регулируется шнуровкой на затылочной части подшлемника. Шлейф согревает шею и защищает от скатывающихся за воротник капель.",
    specifications: {
      color: "черный",
      fabric: "диагональ (100% хлопок)",
      density: "210 г/м2",
      lining: "бязь",
      weight_un: 0.5,
      volume_un: 0.0012
    },
    certificate_url: null,
    image_url: null
  },
  {
    sku: "0005",
    name: "Подшлемник ватный на искусственном меху",
    price_per_item: 2.40,
    price_per_pack: 240.00,
    pack_quantity: 100,
    description: "Подшлемник зимний предназначен для защиты головы при выполнении строительно-монтажных, аварийных и других работ в условиях пониженных температур. Используется совместно с другими СИЗ (каски, щитки) либо без них. Шлейф подшлемника согревает шею.",
    specifications: {
      fabric: "износостойкая 100% х/б ткань",
      density: "210 г/м2",
      insulation: "ватин, 1 слой (плотность 280 г/м2)",
      lining: "искусственный мех"
    },
    certificate_url: null,
    image_url: null
  },
  {
    sku: "0006",
    name: "Подшлемник на двойном ватине (смесовая ткань)",
    price_per_item: 1.80,
    price_per_pack: 180.00,
    pack_quantity: 100,
    description: "Классическая модель подшлемника, предназначена для защиты головы. Размер регулируется шнуровкой на затылочной части подшлемника. Шлейф согревает шею и защищает от скатывающихся за воротник капель.",
    specifications: {
      color: "синий",
      fabric: "смесовая",
      lining: "бязь",
      insulation: "двухслойный ватин (плотность 280 г/м2)",
      weight_un: 0.5,
      volume_un: 0.0012
    },
    certificate_url: null,
    image_url: null
  },
  {
    sku: "0007",
    name: "Подшлемник ватный на флисе",
    price_per_item: 2.25,
    price_per_pack: 225.00,
    pack_quantity: 100,
    description: "Классическая модель подшлемника, предназначена для защиты головы. Размер регулируется шнуровкой на затылочной части подшлемника. Шлейф подшлемника согревает шею и защищает от скатывающихся за воротник капель.",
    specifications: {
      fabric: "износостойкая 100% х/б ткань",
      density: "210 г/м2",
      insulation: "ватин, 1 слой (плотность 280 г/м2)",
      lining: "флис (плотность 130 г/м2)"
    },
    certificate_url: null,
    image_url: null
  },
  {
    sku: "0008",
    name: "Подшлемник – накасник",
    price_per_item: 2.30,
    price_per_pack: 230.00,
    pack_quantity: 100,
    description: "Применяется для защиты от ОПЗ, ветра и низких температур. Применение универсальное допускается только с защитными касками. Размер регулируется хлястиком с застёжкой велкро. Шлейф подшлемника и накладка для ушей опускаются.",
    specifications: {
      fabric: "износостойкая плотная ткань (х/б 65%, п/э 35%)",
      density: "240 г/м2",
      insulation: "флис",
      lining: "флис"
    },
    certificate_url: null,
    image_url: null
  },
  {
    sku: "0009",
    name: "Подшлемник трикотажный – балаклава",
    price_per_item: 1.75,
    price_per_pack: 175.00,
    pack_quantity: 100,
    description: "Предназначен для защиты от пониженных температур и механических воздействий. Используют подшлемник под защитную каску или без неё.",
    specifications: {
      color: "черный"
    },
    certificate_url: null,
    image_url: null
  },
  {
    sku: "0010",
    name: "Сумка для спецодежды 700*350*615",
    price_per_item: 800.00,
    price_per_pack: 800.00,
    pack_quantity: 1,
    description: "Универсальная сумка для переноски инструментов, оборудования, спецодежды. Большое основное отделение объемом 150 литров с верхней застежкой-молнией. Фронтальные широкие ремни позволяют использовать сумку в качестве рюкзака. Прозрачный кармашек для листка. Усиленное дно, широкие ручки.",
    specifications: {
      size: "70х35х61,5 см",
      fabric: "ткань Оксфорд 600ПУ, водонепроницаемая и износостойкая"
    },
    certificate_url: null,
    image_url: null
  },
  {
    sku: "0011",
    name: "Чехол для очков (микрофибра) 240*135*75 мм",
    price_per_item: 75.00,
    price_per_pack: 75.00,
    pack_quantity: 1,
    description: "Чехол для хранения очков универсальный мягкий из микрофибры имеет люверсы, стягивающие шнур.",
    specifications: {
      size: "240*135 мм",
      fabric: "микрофибра"
    },
    certificate_url: null,
    image_url: null
  },
  {
    sku: "0012",
    name: "Чехол для очков (микрофибра) 185*100*70 мм",
    price_per_item: 70.00,
    price_per_pack: 70.00,
    pack_quantity: 1,
    description: "Чехол для хранения очков универсальный мягкий из микрофибры имеет люверсы, стягивающие шнур.",
    specifications: {
      size: "185*100*70 мм",
      fabric: "микрофибра"
    },
    certificate_url: null,
    image_url: null
  },
  {
    sku: "0013",
    name: "Фартук брезентовый ОП",
    price_per_item: 185.00,
    price_per_pack: 185.00,
    pack_quantity: 1,
    description: "Фартук с нагрудником из прочного брезента с огнестойкой пропиткой. Предназначен для защиты от искр, брызг расплавленного металла и повышенной температуры передней и боковых частей тела. Широко используются сварщиками.",
    specifications: {
      fabric: "Брезент арт.11292ОП",
      density: "350 г/м2"
    },
    certificate_url: null,
    image_url: null
  },
  {
    sku: "0014",
    name: "Нарукавники брезентовые ОП",
    price_per_item: 150.00,
    price_per_pack: 150.00,
    pack_quantity: 1,
    description: "Брезентовые нарукавники с огнестойкой пропиткой, обеспечивают защиту от повреждающего воздействия высоких температур, в т. ч. от прямого контакта с раскаленными поверхностями, искр и брызг расплавленного металла, окалины и непродолжительного воздействия открытого пламени.",
    specifications: {
      fabric: "Брезент с огнестойкой пропиткой",
      density: "350 г/м2"
    },
    certificate_url: null,
    image_url: null
  }
];