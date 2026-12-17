import { existsSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { techniques } from "./techniques";

describe("techniques", () => {
  it("перечисляет все обещанные PRD приёмы", () => {
    const titles = techniques.map((item) => item.title);

    expect(titles).toEqual(
      expect.arrayContaining([
        "Разделение по маршрутам",
        "Динамический импорт виджета",
        "Загрузка по требованию",
        "Анализатор бандла",
        "Кэш вместо повторных запросов",
        "Шрифты и изображения",
      ]),
    );
    expect(techniques).toHaveLength(6);
  });

  it.each(techniques)("приём «$title» ссылается на существующий файл", ({ file }) => {
    expect(existsSync(path.resolve(process.cwd(), file))).toBe(true);
  });
});
