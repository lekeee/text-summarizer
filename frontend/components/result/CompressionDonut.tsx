import Card from "@/components/ui/Card";

interface CompressionDonutProps {
  summaryWords: number;
  originalWords: number;
}

export default function CompressionDonut({ summaryWords, originalWords }: CompressionDonutProps) {
  const keptPercent = originalWords ? Math.min(100, Math.round((summaryWords / originalWords) * 100)) : 0;
  const droppedWords = Math.max(0, originalWords - summaryWords);

  return (
    <Card className="flex flex-wrap items-center gap-[22px] p-[22px]">
      <div
        role="img"
        aria-label={`Sažetak zadržava ${keptPercent}% reči originala`}
        className="relative size-[132px] shrink-0 rounded-full"
        style={{
          background: `conic-gradient(var(--color-brand-600) 0 ${keptPercent * 3.6}deg, var(--color-gray-200) 0)`,
        }}
      >
        <div className="absolute inset-3.5 flex flex-col items-center justify-center rounded-full bg-surface">
          <span className="text-[26px] font-bold tracking-tight">{100 - keptPercent}%</span>
          <span className="text-xs text-gray-600">kraće</span>
        </div>
      </div>

      <div className="flex flex-[1_1_140px] flex-col gap-3">
        <span className="text-sm font-semibold">Kompresija</span>
        <div className="flex items-center gap-2 text-[13px] text-gray-600">
          <span className="size-2.5 rounded-[3px] bg-brand-600" />
          Sažetak
          <strong className="ml-auto text-gray-900 tabular-nums">{summaryWords} reči</strong>
        </div>
        <div className="flex items-center gap-2 text-[13px] text-gray-600">
          <span className="size-2.5 rounded-[3px] bg-gray-200" />
          Izostavljeno
          <strong className="ml-auto text-gray-900 tabular-nums">{droppedWords} reči</strong>
        </div>
      </div>
    </Card>
  );
}
