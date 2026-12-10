import { Badge, type BadgeTone } from "@/components/ui/badge";
import { PRIORITY_LABELS, STATUS_LABELS, type TaskPriority, type TaskStatus } from "@/types/task";

const statusTone: Record<TaskStatus, BadgeTone> = {
  todo: "neutral",
  in_progress: "warning",
  done: "success",
};

const priorityTone: Record<TaskPriority, BadgeTone> = {
  low: "neutral",
  medium: "accent",
  high: "danger",
};

export function StatusBadge({ status }: { status: TaskStatus }) {
  return (
    <Badge tone={statusTone[status]} dot>
      {STATUS_LABELS[status]}
    </Badge>
  );
}

export function PriorityBadge({ priority }: { priority: TaskPriority }) {
  return <Badge tone={priorityTone[priority]}>{PRIORITY_LABELS[priority]}</Badge>;
}
