export type Material = {
  name: string;
  use: string;
  note: string;
  example?: boolean;
};

export const materials: Material[] = [
  {
    name: 'Хуш',
    use: 'Гадна банз',
    note: 'Давирхайлаг, чийгэнд тэсвэртэй, удаан эдэлгээтэй.',
    example: true,
  },
  {
    name: 'Улиас',
    use: 'Суудал, түшлэг',
    note: 'Халуунд хайрахгүй, давирхай гаргахгүй.',
    example: true,
  },
  {
    name: 'Зэвэрдэггүй ган',
    use: 'Тууз, бэхэлгээ',
    note: 'Модны агшилт, тэлэлтэд тааруулж чангалдаг.',
    example: true,
  },
  {
    name: 'Хатууруулсан шил',
    use: 'Хаалга, цонх',
    note: 'Халуунд тэсвэртэй, 8 мм зузаантай.',
    example: true,
  },
  {
    name: 'Зуух',
    use: 'Халаалт',
    note: 'Цахилгаан эсвэл түлээний, сауны эзэлхүүнд тааруулж сонгоно.',
    example: true,
  },
];
