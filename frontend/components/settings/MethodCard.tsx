import { Hourglass, Layers, Sparkles, Waypoints, type LucideIcon } from "lucide-react";
import { capitalize } from "@/lib/format";
import type { SummaryMethod } from "@/types/summary";

const METHOD_ICONS: Record<string, LucideIcon> = {
  textrank: Waypoints,
  submodular: Layers,
  llm: Sparkles,
};

interface MethodCardProps {
  method: SummaryMethod;
  selected: boolean;
  onSelect: () => void;
}

export default function MethodCard({ method, selected, onSelect }: MethodCardProps) {
  const tag = method.kind ? capitalize(method.kind) : "Uskoro";
  const Icon = METHOD_ICONS[method.id] ?? Waypoints;

  return (
    <button
      type="button"
      aria-pressed={selected}
      disabled={!method.available}
      onClick={onSelect}
      className={`flex flex-[1_1_200px] flex-col gap-3 rounded-2xl border-[1.5px] p-4 text-left transition-[border-color,box-shadow] disabled:cursor-not-allowed disabled:opacity-55 ${
        selected
          ? "border-brand-600 bg-brand-25 shadow-selected"
          : "border-gray-200 bg-surface shadow-xs enabled:hover:border-gray-300"
      }`}
    >
      <span className="flex w-full items-start justify-between">
        <span
          className={`flex size-11 items-center justify-center rounded-xl ${
            method.available ? "bg-brand-100 text-brand-600" : "bg-gray-100 text-gray-500"
          }`}
        >
          {method.available ? <Icon size={24} /> : <Hourglass size={22} />}
        </span>
        <span
          className={`flex size-5 items-center justify-center rounded-full border-[1.5px] ${
            selected ? "border-brand-600 bg-brand-600" : "border-gray-300 bg-surface"
          }`}
        >
          {selected && <span className="size-2 rounded-full bg-white" />}
        </span>
      </span>

      <span className="flex flex-col gap-1">
        <span className="text-[15px] font-semibold">{method.name}</span>
        <span className="text-[13px] leading-normal text-gray-600">{method.description}</span>
      </span>

      <span className="self-start rounded-md border border-gray-200 px-2 py-0.5 text-xs font-medium text-gray-700">{tag}</span>
    </button>
  );
}
