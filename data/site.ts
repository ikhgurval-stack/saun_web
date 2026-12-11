import type { Heater } from './saunas';

export const site = {
  sections: {
    about: { id: 'about', title: 'Бидний тухай' },
    services: { id: 'services', title: 'Үйлчилгээ' },
    models: { id: 'models', title: 'Загварууд' },
    projects: { id: 'projects', title: 'Хийсэн ажлууд' },
    process: { id: 'process', title: 'Ажлын явц' },
    materials: { id: 'materials', title: 'Материал' },
    testimonials: { id: 'testimonials', title: 'Сэтгэгдэл' },
    contact: { id: 'contact', title: 'Холбоо барих' },
  },
  labels: {
    example: 'жишээ',
    photo: 'Зураг',
    call: 'Залгах',
    messenger: 'Messenger',
    address: 'Хаяг',
    hours: 'Ажлын цаг',
    socials: 'Сошиал',
    glass: 'шилтэй',
    none: 'Байхгүй',
  },
  specs: {
    outerDiameter: 'Гадна диаметр',
    length: 'Урт',
    stave: 'Банз, зузаан × өргөн',
    staveCount: 'Банзны тоо',
    bands: 'Тууз',
    door: 'Хаалга',
    window: 'Цонх',
    benches: 'Суудлын өндөр',
    heater: 'Зуух',
    chimney: 'Яндан',
    porch: 'Саравч',
    wood: 'Мод',
  },
  heaters: { electric: 'Цахилгаан', wood: 'Түлээний' } satisfies Record<Heater, string>,
  units: { mm: 'мм', pieces: 'ш' },
  chooser: {
    title: 'Сайтын хоёр хувилбар',
    lead: 'Агуулга нь ижил, харагдац нь өөр. Хоёуланг нь үзээд аль нь илүү тохирохыг сонгоно уу.',
    variants: [
      {
        href: '/a/',
        label: 'A',
        name: 'Нарийвчлал',
        text: '3D торхон саун гүйлгэхэд эргэж, давхаргаараа задарна. Техникийн зураг шиг хэмжээний шугамтай.',
      },
      {
        href: '/b/',
        label: 'B',
        name: 'Даруу',
        text: 'Том бодит зураг, их хоосон зай, зөөлөн анимац. 3D зөвхөн загваруудын хэсэгт, эргүүлж харах жижиг хэлбэрээр.',
      },
    ],
  },
};
