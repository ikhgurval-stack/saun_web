import type { Heater } from './saunas';

export type Beat = {
  id: string;
  title: string;
  text: string;
  photo?: string;
};

const beats: Beat[] = [
  { id: 'room', title: 'Хоосон өрөө', text: 'Байшин, оффисын өрөөний булан: {width} × {depth} × {height} мм.' },
  { id: 'frame', title: 'Каркас, дулаалга', text: 'Модон каркас {frame} мм, дотор нь {insulation} мм дулаалга.' },
  { id: 'foil', title: 'Фольгон уурын хаалт', text: 'Уурыг хананд нэвчүүлэхгүй. Доторлогооны ард {airGap} мм агаарын зай.' },
  { id: 'lining', title: 'Доторлогоо', text: 'Вагонк {lining} × {board} мм, таазнаас эхэлнэ: нийт {boards} банз.' },
  { id: 'furnish', title: 'Суудал, зуух, гэрэл, хаалга', text: '{tiers} шат суудал, {kw} кВт {heater} зуух, LED гэрэл, {door}.' },
  { id: 'enter', title: 'Саун бэлэн', text: 'Хаалгаар ороход дулаан гэрэл угтана.' },
];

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
    skip: 'Алгасах',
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
  layers: {
    staves: 'Гадна банз',
    bands: 'Туузан бэхэлгээ',
    walls: 'Урд, хойд хана, хаалга',
    benches: 'Суудал',
    heater: 'Зуух',
  },
  units: { mm: 'мм', pieces: 'ш' },
  story: {
    beats,
    doors: { glass: 'шилэн хаалга', wood: 'модон хаалга' },
  },
  chooser: {
    title: 'Сайтын гурван хувилбар',
    lead: 'Гурван өөр харагдац. Бүгдийг нь үзээд аль нь илүү тохирохыг сонгоно уу.',
    variants: [
      {
        href: '/a/',
        label: 'A',
        name: 'Нарийвчлал',
        text: 'Торхон сауны 3D. Харьцуулах зориулалттай хуучин хувилбар.',
      },
      {
        href: '/b/',
        label: 'B',
        name: 'Дэлгэц дүүрэн',
        text: 'Дэлгэц дүүрэн 3D угсралт, шат бүрт бодит зураг, тайлбар. Доор нь ажлын явц, бидний тухай, хийсэн ажлууд, холбоо барих.',
      },
      {
        href: '/c/',
        label: 'C',
        name: 'Хоосон өрөөнөөс саун хүртэл',
        text: 'Дотор сауны 3D угсралтын түүх, түүний дараа сайтын бүх хэсэг.',
      },
    ],
  },
};
