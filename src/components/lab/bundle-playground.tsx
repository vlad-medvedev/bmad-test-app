"use client";

import { useState } from "react";

/**
 * Демонстрационный «тяжёлый» виджет. Файл специально не импортируется
 * статически: он живёт в отдельном чанке и подгружается только по клику.
 */
export function BundlePlayground() {
  const [limit, setLimit] = useState(250_000);
  const [result, setResult] = useState<{ count: number; ms: number } | null>(null);

  function run() {
    const started = performance.now();
    let count = 0;

    for (let candidate = 2; candidate <= limit; candidate += 1) {
      let isPrime = true;
      for (let divisor = 2; divisor * divisor <= candidate; divisor += 1) {
        if (candidate % divisor === 0) {
          isPrime = false;
          break;
        }
      }
      if (isPrime) count += 1;
    }

    setResult({ count, ms: Math.round(performance.now() - started) });
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <label htmlFor="prime-limit" style={{ fontSize: 13, color: "#5b6478" }}>
        Верхняя граница перебора: {limit.toLocaleString("ru-RU")}
      </label>
      <input
        id="prime-limit"
        type="range"
        min={50_000}
        max={500_000}
        step={50_000}
        value={limit}
        onChange={(event) => {
          setLimit(Number(event.target.value));
          setResult(null);
        }}
      />
      <button
        type="button"
        onClick={run}
        style={{
          alignSelf: "flex-start",
          height: 36,
          paddingInline: 14,
          borderRadius: 8,
          border: "1px solid #cbd1e1",
          background: "#fff",
          fontWeight: 550,
        }}
      >
        Посчитать простые числа
      </button>
      {result && (
        <p style={{ fontSize: 14 }}>
          Найдено <strong>{result.count.toLocaleString("ru-RU")}</strong> простых чисел за{" "}
          <strong>{result.ms} мс</strong>.
        </p>
      )}
    </div>
  );
}
