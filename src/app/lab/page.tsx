import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { LabLazyDemo } from "@/components/lab/lab-lazy-demo";
import styles from "@/components/lab/lab.module.scss";

export const metadata: Metadata = {
  title: "Производительность",
};

const techniques = [
  {
    title: "Разделение по маршрутам",
    text: "Каждая страница — свой чанк. Пользователь, открывший /tasks, не качает код дашборда.",
    code: "app/dashboard, app/tasks, app/lab",
  },
  {
    title: "Динамический импорт виджета",
    text: "График на дашборде подключён через next/dynamic с собственным скелетоном загрузки.",
    code: "dynamic(() => import('.../activity-chart'))",
  },
  {
    title: "Загрузка по требованию",
    text: "Модуль перебора простых чисел грузится только после клика — это видно в Network.",
    code: "await import('./bundle-playground')",
  },
  {
    title: "Анализатор бандла",
    text: "ANALYZE=true npm run build открывает treemap и показывает, кто занимает first load JS.",
    code: "ANALYZE=true npm run build",
  },
  {
    title: "Кэш вместо повторных запросов",
    text: "staleTime 30 секунд и keepPreviousData: фильтры не мигают, API не дёргается зря.",
    code: "staleTime: 30_000, placeholderData",
  },
  {
    title: "Шрифты и изображения",
    text: "next/font отдаёт woff2 с нужными сабсетами, next/image — avif/webp без CLS.",
    code: "next/font, formats: ['image/avif']",
  },
] as const;

export default function LabPage() {
  return (
    <>
      <PageHeader
        eyebrow="Экран 3"
        title="Производительность"
        description="Что реально сделано в этом стенде: разделение чанков, ленивые импорты, кэш данных и контроль размера бандла."
      />

      <div className={styles.grid}>
        {techniques.map((item) => (
          <article key={item.title} className={styles.card}>
            <h2 className={styles.cardTitle}>{item.title}</h2>
            <p className={styles.cardText}>{item.text}</p>
            <code className={styles.codeLine}>{item.code}</code>
          </article>
        ))}
      </div>

      <div style={{ paddingTop: 24 }}>
        <LabLazyDemo />
      </div>
    </>
  );
}
