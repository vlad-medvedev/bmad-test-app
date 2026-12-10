"use client";

import { useState, type ComponentType } from "react";
import { Button } from "@/components/ui/button";
import styles from "./lab.module.scss";

export function LabLazyDemo() {
  const [Widget, setWidget] = useState<ComponentType | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [loadMs, setLoadMs] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function loadChunk() {
    setIsLoading(true);
    setError(null);
    const started = performance.now();

    try {
      const chunk = await import("./bundle-playground");
      setWidget(() => chunk.BundlePlayground);
      setLoadMs(Math.round(performance.now() - started));
    } catch {
      setError("Не удалось загрузить чанк. Проверьте консоль и сеть.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <section className={styles.demoCard} aria-labelledby="lazy-demo-title">
      <header className={styles.demoHead}>
        <div>
          <h2 id="lazy-demo-title" className={styles.demoTitle}>
            Ленивая загрузка по клику
          </h2>
          <p className={styles.demoText}>
            Компонент не входит в initial bundle страницы: чанк запрашивается только
            после нажатия кнопки.
          </p>
        </div>
        {loadMs !== null && (
          <span className={styles.metric}>чанк за {loadMs} мс</span>
        )}
      </header>

      {error && (
        <p className={styles.demoError} role="alert">
          {error}
        </p>
      )}

      {Widget ? (
        <Widget />
      ) : (
        <div className={styles.demoPlaceholder}>
          <Button onClick={loadChunk} isLoading={isLoading}>
            Загрузить чанк
          </Button>
          <p className={styles.demoHint}>
            `import()` выполнится в момент клика — вкладка Network покажет отдельный
            JS-файл.
          </p>
        </div>
      )}
    </section>
  );
}
