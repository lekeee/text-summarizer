import { methodColor } from "@/lib/evaluation";
import type { EvaluationMethod } from "@/types/evaluation";

export default function MethodLabel({ method }: { method: EvaluationMethod }) {
  return (
    <span className="flex items-center gap-2">
      <span className="size-2.5 shrink-0 rounded-[3px]" style={{ background: methodColor(method.id) }} />
      <span className="font-medium">{method.name}</span>
      {method.kind === "baseline" && (
        <span className="rounded border border-gray-200 px-1.5 text-[11px] text-gray-500">baseline</span>
      )}
    </span>
  );
}
