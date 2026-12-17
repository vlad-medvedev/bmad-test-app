/**
 * Приёмы оптимизации, которые реально применены в стенде.
 * Каждая ссылка на файл проверяется тестом: если файл переименован,
 * карточка на `/lab` перестанет врать.
 */
export const techniques = [
  {
    title: "Разделение по маршрутам",
    text: "Каждая страница — свой чанк. Пользователь, открывший /tasks, не качает код дашборда.",
    code: "app/dashboard/page.tsx",
    file: "src/app/dashboard/page.tsx",
  },
  {
    title: "Динамический импорт виджета",
    text: "График на дашборде подключён через next/dynamic с собственным скелетоном загрузки.",
    code: "dynamic(() => import('.../activity-chart'))",
    file: "src/app/dashboard/page.tsx",
  },
  {
    title: "Загрузка по требованию",
    text: "Модуль перебора простых чисел грузится только после клика — это видно в Network.",
    code: "await import('./bundle-playground')",
    file: "src/components/lab/lab-lazy-demo.tsx",
  },
  {
    title: "Анализатор бандла",
    text: "ANALYZE=true npm run build открывает treemap и показывает, кто занимает first load JS.",
    code: "ANALYZE=true next build",
    file: "next.config.ts",
  },
  {
    title: "Кэш вместо повторных запросов",
    text: "staleTime 30 секунд и keepPreviousData: фильтры не мигают, API не дёргается зря.",
    code: "staleTime: 30_000, placeholderData",
    file: "src/lib/query/tasks.ts",
  },
  {
    title: "Шрифты и изображения",
    text: "next/font отдаёт woff2 с нужными сабсетами, next/image — avif/webp без CLS.",
    code: "formats: ['image/avif', 'image/webp']",
    file: "next.config.ts",
  },
] as const;
