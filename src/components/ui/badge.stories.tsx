import type { Meta, StoryObj } from "@storybook/react-vite";
import { Badge } from "./badge";

const meta = {
  title: "UI/Badge",
  component: Badge,
  parameters: { layout: "centered" },
  argTypes: {
    tone: {
      control: "select",
      options: ["neutral", "accent", "success", "warning", "danger"],
    },
    dot: { control: "boolean" },
  },
} satisfies Meta<typeof Badge>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Neutral: Story = {
  args: { children: "К выполнению", tone: "neutral" },
};

export const Accent: Story = {
  args: { children: "Средний", tone: "accent" },
};

export const Success: Story = {
  args: { children: "Готово", tone: "success", dot: true },
};

export const Warning: Story = {
  args: { children: "В работе", tone: "warning", dot: true },
};

export const Danger: Story = {
  args: { children: "Высокий", tone: "danger" },
};

export const WithDot: Story = {
  args: { children: "С точкой", tone: "neutral", dot: true },
};
