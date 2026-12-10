"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import styles from "./site-header.module.scss";

const links = [
  { href: "/", label: "Обзор" },
  { href: "/dashboard", label: "Дашборд" },
  { href: "/tasks", label: "Задачи" },
  { href: "/lab", label: "Производительность" },
] as const;

export function SiteHeader() {
  const pathname = usePathname();

  return (
    <header className={styles.header}>
      <div className={`container ${styles.inner}`}>
        <Link href="/" className={styles.brand} aria-label="bmad-test-app, на главную">
          <span className={styles.mark}>b</span>
          <span className={styles.brandText}>
            bmad-test-app
            <small>лаборатория стека</small>
          </span>
        </Link>

        <nav className={styles.nav} aria-label="Основная навигация">
          {links.map((link) => {
            const isActive =
              link.href === "/" ? pathname === "/" : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={styles.link}
                aria-current={isActive ? "page" : undefined}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <span className={styles.stackTag} title="Проект идёт по методологии BMAD">
          BMAD · стек-стенд
        </span>
      </div>
    </header>
  );
}
