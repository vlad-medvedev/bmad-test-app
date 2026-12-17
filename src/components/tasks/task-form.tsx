"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { useCreateTask } from "@/lib/query/tasks";
import { PRIORITIES, PRIORITY_LABELS, type TaskPriority } from "@/types/task";
import styles from "./tasks.module.scss";

export function TaskForm({ onCreated }: { onCreated?: () => void } = {}) {
  const createTask = useCreateTask();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState<TaskPriority>("medium");
  const [assignee, setAssignee] = useState("");
  const [tags, setTags] = useState("");
  const [validationError, setValidationError] = useState<string | null>(null);
  const [justCreated, setJustCreated] = useState(false);

  function touch() {
    if (justCreated) setJustCreated(false);
    if (validationError) setValidationError(null);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedTitle = title.trim();

    if (trimmedTitle.length < 3) {
      setValidationError("Название должно быть не короче 3 символов");
      return;
    }

    try {
      await createTask.mutateAsync({
        title: trimmedTitle,
        description: description.trim() || undefined,
        priority,
        assignee: assignee.trim() || undefined,
        tags: tags
          .split(",")
          .map((tag) => tag.trim())
          .filter(Boolean)
          .slice(0, 5),
      });

      setTitle("");
      setDescription("");
      setAssignee("");
      setTags("");
      setPriority("medium");
      setJustCreated(true);
      // Родитель решает, что показывать: список обновился или задача за фильтрами.
      onCreated?.();
    } catch {
      // текст ошибки берём из createTask.error ниже
    }
  }

  const mutationError = createTask.isError
    ? createTask.error instanceof Error
      ? createTask.error.message
      : "Не удалось создать задачу"
    : null;

  return (
    <form className={styles.form} onSubmit={handleSubmit} aria-label="Новая задача">
      <h2 className={styles.formTitle}>Новая задача</h2>
      <p className={styles.formHint}>Название обязательно, остальное — по вкусу.</p>

      <div className={styles.field}>
        <label className={styles.label} htmlFor="new-title">
          Название
        </label>
        <input
          id="new-title"
          className={styles.input}
          value={title}
          onChange={(event) => {
            setTitle(event.target.value);
            touch();
          }}
          placeholder="Например: проверить first load JS"
          aria-invalid={Boolean(validationError)}
        />
      </div>

      <div className={styles.field}>
        <label className={styles.label} htmlFor="new-description">
          Описание
        </label>
        <textarea
          id="new-description"
          className={styles.textarea}
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          placeholder="Что нужно сделать"
        />
      </div>

      <div className={styles.formRow}>
        <div className={styles.field}>
          <label className={styles.label} htmlFor="new-priority">
            Приоритет
          </label>
          <select
            id="new-priority"
            className={styles.select}
            value={priority}
            onChange={(event) => setPriority(event.target.value as TaskPriority)}
          >
            {PRIORITIES.map((value) => (
              <option key={value} value={value}>
                {PRIORITY_LABELS[value]}
              </option>
            ))}
          </select>
        </div>

        <div className={styles.field}>
          <label className={styles.label} htmlFor="new-assignee">
            Исполнитель
          </label>
          <input
            id="new-assignee"
            className={styles.input}
            value={assignee}
            onChange={(event) => setAssignee(event.target.value)}
            placeholder="Имя"
          />
        </div>
      </div>

      <div className={styles.field}>
        <label className={styles.label} htmlFor="new-tags">
          Теги через запятую
        </label>
        <input
          id="new-tags"
          className={styles.input}
          value={tags}
          onChange={(event) => setTags(event.target.value)}
          placeholder="ui, perf"
        />
      </div>

      {validationError && (
        <p className={styles.formError} role="alert">
          {validationError}
        </p>
      )}
      {mutationError && (
        <p className={styles.formError} role="alert">
          {mutationError}
        </p>
      )}
      {justCreated && (
        <p className={styles.formSuccess} role="status">
          Задача добавлена — список обновился.
        </p>
      )}

      <Button type="submit" isLoading={createTask.isPending}>
        Добавить задачу
      </Button>
    </form>
  );
}
