import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "./button";

const meta = {
  title: "UI/Button",
  component: Button,
  parameters: { layout: "centered" },
  argTypes: {
    variant: {
      control: "select",
      options: ["primary", "secondary", "ghost", "danger"],
    },
    size: { control: "inline-radio", options: ["sm", "md"] },
    isLoading: { control: "boolean" },
    disabled: { control: "boolean" },
  },
} satisfies Meta<typeof Button>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Primary: Story = {
  args: { children: "Сохранить", variant: "primary", size: "md" },
};

export const Secondary: Story = {
  args: { children: "Отмена", variant: "secondary", size: "md" },
};

export const Ghost: Story = {
  args: { children: "Подробнее", variant: "ghost", size: "md" },
};

export const Danger: Story = {
  args: { children: "Удалить", variant: "danger", size: "md" },
};

export const Small: Story = {
  args: { children: "Сбросить", variant: "secondary", size: "sm" },
};

export const Loading: Story = {
  args: { children: "Сохраняем…", variant: "primary", isLoading: true },
};

export const Disabled: Story = {
  args: { children: "Недоступно", variant: "primary", disabled: true },
};
