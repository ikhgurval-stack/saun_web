export type Project = {
  id: string;
  title: string;
  location: string;
  year: number;
  image?: string;
  example?: boolean;
};

export const projects: Project[] = [
  { id: 'terelj', title: 'Зуслангийн байшингийн саун', location: 'Тэрэлж', year: 2025, example: true },
  { id: 'ulaanbaatar', title: 'Оффисын саун', location: 'Улаанбаатар', year: 2025, example: true },
  { id: 'khentii', title: 'Зочид буудлын саун', location: 'Хэнтий аймаг', year: 2024, example: true },
];
