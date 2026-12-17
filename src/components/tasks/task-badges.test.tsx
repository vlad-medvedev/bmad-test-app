import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { PRIORITIES, PRIORITY_LABELS, STATUSES, STATUS_LABELS } from "@/types/task";
import { PriorityBadge, StatusBadge } from "./task-badges";

describe("StatusBadge", () => {
  it.each(STATUSES)("подписывает статус %s", (status) => {
    render(<StatusBadge status={status} />);

    expect(screen.getByText(STATUS_LABELS[status])).toBeInTheDocument();
  });
});

describe("PriorityBadge", () => {
  it.each(PRIORITIES)("подписывает приоритет %s", (priority) => {
    render(<PriorityBadge priority={priority} />);

    expect(screen.getByText(PRIORITY_LABELS[priority])).toBeInTheDocument();
  });
});
