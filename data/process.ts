export type Step = {
  title: string;
  text: string;
  example?: boolean;
};

export const steps: Step[] = [
  {
    title: 'Зөвлөгөө',
    text: 'Таны хэрэгцээ, талбай, төсөвт тохирох загварыг санал болгоно.',
    example: true,
  },
  {
    title: 'Хэмжилт',
    text: 'Талбай дээр очиж хэмжилт хийн, суурийн шийдлийг тохиролцоно.',
    example: true,
  },
  {
    title: 'Зураг төсөл',
    text: 'Хэмжээ бүрийг миллиметрээр тусгасан зургийг тантай хамт хянана.',
    example: true,
  },
  {
    title: 'Үйлдвэрлэл',
    text: 'Банз, тууз, хана, суудлыг цехэдээ бэлтгэнэ.',
    example: true,
  },
  {
    title: 'Угсралт',
    text: 'Газар дээр нь угсарч, зуухыг суурилуулна.',
    example: true,
  },
  {
    title: 'Хүлээлгэн өгөх',
    text: 'Ашиглах заавар өгч, баталгааны хугацааг эхлүүлнэ.',
    example: true,
  },
];
