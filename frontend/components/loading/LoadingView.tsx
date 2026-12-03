"use client";

import { Check } from "lucide-react";
import { loadingPhasesFor, useSummarizer } from "@/context/SummarizerContext";
import ResultSkeleton from "./ResultSkeleton";

export default function LoadingView() {
  const { methodId, selectedMethod, ratio, loadingPhase } = useSummarizer();
  const phases = loadingPhasesFor(methodId);
  const progress = Math.round((loadingPhase / phases.length) * 100);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex w-full max-w-[560px] animate-fade-up flex-col gap-[18px] self-center rounded-3xl bg-surface px-5 py-6 shadow-wizard sm:px-7">
        <div className="flex items-center gap-3.5">
          <span className="size-9 shrink-0 animate-spin rounded-full border-[3px] border-brand-100 border-t-brand-600" />
          <div className="flex flex-col gap-0.5">
            <span role="status" className="text-[17px] font-semibold">
              Sažimam dokument…
            </span>
            <span className="text-sm text-gray-600">
              {selectedMethod?.name} · {ratio}% dužine
            </span>
          </div>
          <span className="ml-auto text-sm font-semibold text-brand-600 tabular-nums">{progress}%</span>
        </div>

        <div className="h-1.5 overflow-hidden rounded-[3px] bg-gray-200">
          <div
            className="h-full rounded-[3px] bg-brand-600 transition-[width] duration-500 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>

        <ul className="flex flex-col gap-2.5">
          {phases.map((phase, index) => (
            <li
              key={phase}
              className={`flex items-center gap-2.5 text-sm ${index <= loadingPhase ? "text-gray-900" : "text-gray-500"}`}
            >
              {index < loadingPhase && (
                <span className="flex size-[18px] items-center justify-center rounded-full bg-brand-600">
                  <Check size={10} strokeWidth={4} className="text-white" />
                </span>
              )}
              {index === loadingPhase && (
                <span className="size-[18px] animate-spin rounded-full border-2 border-brand-100 border-t-brand-600" />
              )}
              {index > loadingPhase && <span className="size-[18px] rounded-full border-2 border-gray-300" />}
              {phase}
            </li>
          ))}
        </ul>
      </div>

      <ResultSkeleton />
    </div>
  );
}
