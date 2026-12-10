import styles from "./site-footer.module.scss";

export function SiteFooter() {
  return (
    <footer className={styles.footer}>
      <div className={`container ${styles.inner}`}>
        <p>
          Next.js 16 · React 19 · TypeScript · SCSS Modules · MobX · TanStack Query · Vitest
        </p>
        <p className={styles.note}>Тестовый стенд для прогона BMAD-цикла</p>
      </div>
    </footer>
  );
}
