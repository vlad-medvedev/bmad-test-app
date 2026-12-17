"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import styles from "./tasks.module.scss";

interface DeleteConfirmProps {
  title: string;
  isDeleting: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

/**
 * FR-4: подтверждение удаления. Живёт рядом с экраном задач и не становится
 * UI-примитивом (AD-4). Закрывается по Esc и по клику на фон.
 */
export function DeleteConfirm({ title, isDeleting, onConfirm, onCancel }: DeleteConfirmProps) {
  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") onCancel();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onCancel]);

  return (
    <div className={styles.confirmBackdrop} role="presentation" onClick={onCancel}>
      <div
        className={styles.confirmDialog}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-title"
        onClick={(event) => event.stopPropagation()}
      >
        <h2 id="confirm-title" className={styles.confirmTitle}>
          Удалить задачу?
        </h2>
        <p className={styles.confirmText}>«{title}» будет удалена без возможности вернуть.</p>
        <div className={styles.confirmActions}>
          <Button variant="ghost" size="sm" onClick={onCancel} disabled={isDeleting}>
            Отмена
          </Button>
          <Button variant="danger" size="sm" onClick={onConfirm} isLoading={isDeleting}>
            Удалить
          </Button>
        </div>
      </div>
    </div>
  );
}
