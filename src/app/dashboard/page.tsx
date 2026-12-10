import type { Metadata } from "next";
import dynamic from "next/dynamic";
import { PageHeader } from "@/components/layout/page-header";
import { StatsGrid } from "@/components/dashboard/stats-grid";
import { RecentActivity } from "@/components/dashboard/recent-activity";
import styles from "./page.module.scss";

// Отдельный чанк: график не попадает в initial bundle.
const ActivityChart = dynamic(
  () => import("@/components/dashboard/activity-chart").then((mod) => mod.ActivityChart),
  {
    loading: () => <div className={styles.chartSkeleton} aria-hidden="true" />,
  },
);

export const metadata: Metadata = {
  title: "Дашборд",
};

export default function DashboardPage() {
  return (
    <>
      <PageHeader
        eyebrow="Экран 1"
        title="Дашборд"
        description="Сводка из /api/stats и последние задачи из /api/tasks. График подключён динамическим импортом и грузится своим чанком."
      />

      <div className={styles.stack}>
        <StatsGrid />

        <div className={styles.split}>
          <ActivityChart />
          <RecentActivity />
        </div>
      </div>
    </>
  );
}
