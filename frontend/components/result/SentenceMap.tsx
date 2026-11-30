"use client";

import { useMemo, useState } from "react";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import { countWords } from "@/hooks/useTextStats";
import { formatDecimal } from "@/lib/format";
import type { SentenceScore } from "@/types/summary";

const DENSE_MAP_FROM = 60;

export default function SentenceMap({ sentences }: { sentences: SentenceScore[] }) {
  const [focusedIndex, setFocusedIndex] = useState(() => sentences.find((sentence) => sentence.selected)?.index ?? 0);
  const [showAll, setShowAll] = useState(false);

  const focused = sentences[focusedIndex];
  const dense = sentences.length > DENSE_MAP_FROM;

  const scoreRange = useMemo(() => {
    const scores = sentences.map((sentence) => sentence.score);
    const lowest = Math.min(...scores);
    return { lowest, span: Math.max(...scores) - lowest || 1 };
  }, [sentences]);

  function segmentColor(sentence: SentenceScore): string {
    const strength = (sentence.score - scoreRange.lowest) / scoreRange.span;
    if (sentence.selected) {
      return `color-mix(in srgb, var(--color-brand-600) ${Math.round(55 + 45 * strength)}%, transparent)`;
    }
    return `color-mix(in srgb, var(--color-gray-500) ${Math.round(10 + 35 * strength)}%, transparent)`;
  }

  return (
    <Card className="flex flex-col gap-[18px] p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h2 id="sentence-map" className="text-[17px] font-semibold">
            Mapa važnosti rečenica
          </h2>
          <span className="text-sm text-gray-600">
            Svaki segment je jedna rečenica originala, širina prati njenu dužinu. Izaberite segment da vidite rečenicu.
          </span>
        </div>
        <div className="flex items-center gap-3.5 text-xs text-gray-600">
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-6 rounded-[3px] bg-linear-to-r from-gray-500/10 to-gray-500/45" />
            Ocena
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-3 rounded-[3px] bg-brand-600" />U sažetku
          </span>
        </div>
      </div>

      <div className={`flex h-12 ${dense ? "gap-px" : "gap-[3px]"}`} role="list" aria-labelledby="sentence-map">
        {sentences.map((sentence) => (
          <button
            key={sentence.index}
            type="button"
            role="listitem"
            aria-label={`Rečenica ${sentence.index + 1}`}
            className={`min-w-0 transition-transform duration-100 ${dense ? "rounded-[2px]" : "rounded-md"} ${
              sentence.index === focusedIndex ? "relative z-10 -translate-y-[3px] shadow-focus" : ""
            }`}
            style={{ flex: `${Math.max(1, countWords(sentence.text))} 1 0`, background: segmentColor(sentence) }}
            onMouseEnter={() => setFocusedIndex(sentence.index)}
            onFocus={() => setFocusedIndex(sentence.index)}
            onClick={() => setFocusedIndex(sentence.index)}
          />
        ))}
      </div>

      {focused && (
        <div className="flex items-start gap-3.5 rounded-xl border border-gray-200 bg-gray-50 px-4 py-3.5">
          <span
            className={`shrink-0 rounded-md border border-gray-200 bg-surface px-2 py-[3px] text-xs font-bold ${
              focused.selected ? "text-brand-600" : "text-gray-600"
            }`}
          >
            #{focused.index + 1}
          </span>
          <div className="flex min-w-0 flex-col gap-1.5">
            <span className="text-xs text-gray-600">
              Ocena {formatDecimal(focused.score, 2)} · {focused.selected ? "u sažetku" : "nije u sažetku"}
            </span>
            <span className="text-sm leading-relaxed">{focused.text}</span>
          </div>
        </div>
      )}

      <Button size="xs" className="self-start" aria-expanded={showAll} onClick={() => setShowAll(!showAll)}>
        {showAll ? "Sakrij listu rečenica" : "Prikaži sve rečenice sa ocenama"}
      </Button>

      {showAll && (
        <ol className="flex flex-col gap-1">
          {sentences.map((sentence) => (
            <li
              key={sentence.index}
              className={`flex flex-wrap items-center gap-x-4 gap-y-2 rounded-[10px] px-3 py-2.5 ${
                sentence.selected ? "bg-brand-100" : ""
              }`}
            >
              <span className="w-7 shrink-0 text-xs font-semibold text-gray-500">#{sentence.index + 1}</span>
              <span
                className={`min-w-0 flex-[999_1_420px] text-sm leading-normal ${
                  sentence.selected ? "text-gray-900" : "text-gray-600"
                }`}
              >
                {sentence.text}
              </span>
              <span className="flex flex-[1_1_140px] items-center gap-2.5">
                <span className="h-1.5 flex-1 overflow-hidden rounded-[3px] bg-gray-200">
                  <span
                    className={`block h-full rounded-[3px] ${sentence.selected ? "bg-brand-600" : "bg-gray-400"}`}
                    style={{ width: `${Math.round(sentence.score * 100)}%` }}
                  />
                </span>
                <span className="w-[34px] text-right text-xs text-gray-700 tabular-nums">
                  {formatDecimal(sentence.score, 2)}
                </span>
              </span>
            </li>
          ))}
        </ol>
      )}
    </Card>
  );
}
