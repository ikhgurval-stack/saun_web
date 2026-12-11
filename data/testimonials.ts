export type Testimonial = {
  id: string;
  text: string;
  author: string;
  location: string;
  example?: boolean;
};

export const testimonials: Testimonial[] = [
  {
    id: 'terelj',
    text: 'Хэмжээ бүрийг урьдчилан зураг дээр харуулсан нь итгэл төрүүлсэн. Угсралт хэлсэн хугацаандаа дууссан.',
    author: 'Захиалагч',
    location: 'Тэрэлж',
    example: true,
  },
  {
    id: 'ulaanbaatar',
    text: 'Жижиг талбайд яг тааруулж хийж өгсөн. Хаалга, суудлын өндрийг хүртэл бидэнтэй тохирсон.',
    author: 'Захиалагч',
    location: 'Улаанбаатар',
    example: true,
  },
  {
    id: 'khentii',
    text: 'Саравчтай загвар сонгосон. Өвөл ч гэсэн хурдан халдаг.',
    author: 'Захиалагч',
    location: 'Хэнтий аймаг',
    example: true,
  },
];
