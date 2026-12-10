import type { Metadata } from "next";
import Link from "next/link";
import styles from "./page.module.scss";

export const metadata: Metadata = {
  title: "Обзор стенда",
};

const stack = [
  { name: "Next.js 16", role: "App Router, серверные компоненты, маршрутизация", tag: "framework" },
  { name: "TypeScript", role: "strict-режим, типы на границах API", tag: "types" },
  { name: "SCSS Modules", role: "дизайн-токены, миксины, изолированные классы", tag: "styles" },
  { name: "MobX 7", role: "клиентское состояние: фильтры и выборки", tag: "state" },
  { name: "TanStack Query 5", role: "данные, кэш, оптимистичные мутации", tag: "data" },
  { name: "Vitest + RTL", role: "юнит- и компонентные тесты в jsdom", tag: "tests" },
] as const;

const routes = [
  {
    href: "/dashboard",
    title: "Дашборд",
    text: "Статистика из API, прогресс спринта и ленивый график.",
  },
  {
    href: "/tasks",
    title: "Задачи",
    text: "Поиск, фильтры на MobX, CRUD и оптимистичный статус.",
  },
  {
    href: "/lab",
    title: "Производительность",
    text: "Динамические импорты, ленивая загрузка по клику, анализатор бандла.",
  },
] as const;

export default function HomePage() {
  return (
    <div className={styles.page}>
      <section className={styles.hero}>
        <p className={styles.eyebrow}>Тестовый стенд · BMAD</p>
        <h1 className={styles.title}>
          Стек, собранный целиком —<br />
          и один честный прогон методологии.
        </h1>
        <p className={styles.lead}>
          Next.js + TypeScript, SCSS-модули, MobX и TanStack Query, тесты на Vitest и
          React Testing Library. Всё живое: данные ходят через route handlers, состояние
          разделено по ответственности, бандл собирается с анализом размера.
        </p>
        <div className={styles.ctaRow}>
          <Link href="/tasks" className={styles.primaryCta}>
            Открыть задачи
          </Link>
          <Link href="/dashboard" className={styles.secondaryCta}>
            Смотреть дашборд
          </Link>
        </div>
      </section>

      <section aria-labelledby="stack-title">
        <h2 id="stack-title" className={styles.sectionTitle}>
          Что под капотом
        </h2>
        <div className={styles.stackGrid}>
          {stack.map((item) => (
            <article key={item.name} className={styles.stackCard}>
              <span className={styles.tag}>{item.tag}</span>
              <h3 className={styles.stackName}>{item.name}</h3>
              <p className={styles.stackRole}>{item.role}</p>
            </article>
          ))}
        </div>
      </section>

      <section aria-labelledby="routes-title">
        <h2 id="routes-title" className={styles.sectionTitle}>
          Три экрана
        </h2>
        <div className={styles.routeGrid}>
          {routes.map((route) => (
            <Link key={route.href} href={route.href} className={styles.routeCard}>
              <h3 className={styles.routeTitle}>{route.title}</h3>
              <p className={styles.routeText}>{route.text}</p>
              <span className={styles.routeArrow} aria-hidden="true">
                →
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section className={styles.bmadBand}>
        <div>
          <h2 className={styles.bmadTitle}>Проект идёт по BMAD</h2>
          <p className={styles.bmadText}>
            Brief → PRD → архитектура → эпики и истории → план спринта → реализация.
            Планировочные артефакты складываются в <code>_bmad-output/</code> и живут в
            репозитории рядом с кодом.
          </p>
        </div>
        <code className={styles.bmadCmd}>bmad-help · следующий шаг</code>
      </section>
    </div>
  );
}
