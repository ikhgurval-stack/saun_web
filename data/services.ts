export type Service = {
  title: string;
  text: string;
  example?: boolean;
};

export const services: Service[] = [
  {
    title: 'Торхон саун',
    text: 'Бэлэн загвараас сонгох эсвэл таны хэмжээгээр шинээр зурж хийнэ.',
    example: true,
  },
  {
    title: 'Хүргэлт, угсралт',
    text: 'Улаанбаатар болон орон нутагт хүргэж, газар дээр нь угсарна.',
    example: true,
  },
  {
    title: 'Зуух суурилуулалт',
    text: 'Цахилгаан болон түлээний зуух, яндангийн аюулгүй холболт.',
    example: true,
  },
  {
    title: 'Засвар үйлчилгээ',
    text: 'Баталгаат хугацаанд болон түүнээс хойш үйлчилнэ.',
    example: true,
  },
];
