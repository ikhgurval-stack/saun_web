export type Company = {
  name: string;
  phone: string;
  messenger: string;
  address: string;
  hours: string[];
  socials: { label: string; href: string }[];
  example?: boolean;
};

export type Hero = {
  title: string;
  text: string;
  // The large photo of variant B, e.g. { src: '/images/hero.webp', alt: '…' }.
  image?: { src: string; alt: string };
  example?: boolean;
};

export type Stat = {
  label: string;
  value: number;
  unit: string;
  example?: boolean;
};

export type About = {
  paragraphs: string[];
  stats: Stat[];
  example?: boolean;
};

export const company: Company = {
  name: 'Компанийн нэр',
  phone: '+976 0000 0000',
  messenger: 'https://m.me/',
  address: 'Улаанбаатар хот',
  hours: ['Даваа–Баасан 09:00–18:00', 'Бямба 10:00–15:00'],
  socials: [
    { label: 'Facebook', href: 'https://www.facebook.com/' },
    { label: 'Instagram', href: 'https://www.instagram.com/' },
  ],
  example: true,
};

export const phoneHref = `tel:${company.phone.replace(/\s/g, '')}`;

export const hero: Hero = {
  title: 'Миллиметр бүрийг тооцоолсон торхон саун',
  text: 'Талбайн тань хэмжээнд тааруулж зураг төсөл гаргаад, өөрсдийн цехэд хийж, газар дээр нь угсарна.',
  example: true,
};

export const about: About = {
  paragraphs: [
    'Бид торхон сауны зураг төсөл, үйлдвэрлэл, угсралтыг бүхэлд нь өөрсдөө хийдэг.',
    'Захиалга бүрийг таны талбайн хэмжээ, хүсэлтэд тааруулж, миллиметрийн нарийвчлалтай зураг дээр тохиролцсоны дараа л үйлдвэрлэнэ.',
  ],
  stats: [
    { label: 'Туршлага', value: 8, unit: 'жил', example: true },
    { label: 'Угсарсан', value: 120, unit: 'саун', example: true },
    { label: 'Баталгаа', value: 2, unit: 'жил', example: true },
  ],
  example: true,
};
