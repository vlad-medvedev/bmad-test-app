import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { LabLazyDemo } from "@/components/lab/lab-lazy-demo";
import { techniques } from "@/components/lab/techniques";
import styles from "@/components/lab/lab.module.scss";

export const metadata: Metadata = {
  title: "Производительность",
};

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
            <p className={styles.cardFile}>{item.file}</p>
          </article>
        ))}
      </div>

      <div style={{ paddingTop: 24 }}>
        <LabLazyDemo />
      </div>
    </>
  );
}
