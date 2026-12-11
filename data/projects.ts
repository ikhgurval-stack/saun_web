export type Project = {
  id: string;
  title: string;
  location: string;
  year: number;
  // Path under public/images, e.g. '/images/projects/terelj.webp'.
  image?: string;
  example?: boolean;
};

export const projects: Project[] = [
  { id: 'terelj', title: 'ТС-30, саравчтай', location: 'Тэрэлж', year: 2025, example: true },
  { id: 'ulaanbaatar', title: 'ТС-24', location: 'Улаанбаатар', year: 2025, example: true },
  { id: 'khentii', title: 'ТС-40, саравчтай', location: 'Хэнтий аймаг', year: 2024, example: true },
];
