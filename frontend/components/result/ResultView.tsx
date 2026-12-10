import { Check } from "lucide-react";
import Button from "@/components/ui/Button";
import { capitalize, formatDecimal, formatReadingTime } from "@/lib/format";
import type { SummaryMethod, SummaryResult } from "@/types/summary";
import CompressionDonut from "./CompressionDonut";
import QualityPanel from "./QualityPanel";
import SentenceMap from "./SentenceMap";
import StatTile from "./StatTile";
import SummaryCard from "./SummaryCard";

const WORDS_PER_MINUTE = 200;

interface ResultViewProps {
  result: SummaryResult;
  method?: SummaryMethod;
  onEditSettings: () => void;
  onRestart: () => void;
}

export default function ResultView({ result, method, onEditSettings, onRestart }: ResultViewProps) {
  const { original_words, summary_words, original_sentences, summary_sentences } = result.stats;
  const savedSeconds = Math.max(0, Math.round(((original_words - summary_words) / WORDS_PER_MINUTE) * 60));
  const averageLength = summary_sentences ? summary_words / summary_sentences : 0;

  const stats = [
    { label: "Rečenice", value: `${summary_sentences} / ${original_sentences}`, hint: "u sažetku / u originalu" },
    { label: "Ušteda čitanja", value: formatReadingTime(savedSeconds), hint: `pri ${WORDS_PER_MINUTE} reči u minuti` },
    { label: "Vreme obrade", value: `${formatDecimal(result.elapsed_ms / 1000, 2)} s`, hint: "izmereno na serveru" },
    { label: "Dužina rečenice", value: formatDecimal(averageLength), hint: "prosečno reči u sažetku" },
  ];

  return (
    <div className="flex animate-fade-up flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4 pt-2">
        <div className="flex flex-col gap-1.5">
          <span className="inline-flex items-center gap-2 text-[13px] font-semibold text-brand-600">
            <span className="flex size-[18px] items-center justify-center rounded-full bg-brand-600">
              <Check size={10} strokeWidth={4} className="text-white" />
            </span>
            Gotovo
          </span>
          <h1 className="text-[clamp(26px,3.5vw,34px)] font-bold tracking-tight">Vaš sažetak je spreman</h1>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Button size="sm" onClick={onEditSettings}>
            Promeni podešavanja
          </Button>
          <Button size="sm" variant="dark" onClick={onRestart}>
            Novi dokument
          </Button>
        </div>
      </div>

      <div className="flex flex-wrap items-stretch gap-6">
        <SummaryCard
          summary={result.summary}
          methodName={method?.name ?? result.method}
          methodTag={method?.kind ? capitalize(method.kind) : ""}
          ratio={result.ratio}
        />

        <aside aria-label="Statistika sažetka" className="flex min-w-0 flex-[1_1_340px] flex-col gap-4">
          <CompressionDonut summaryWords={summary_words} originalWords={original_words} />
          <div className="flex flex-wrap gap-4">
            {stats.map((stat) => (
              <StatTile key={stat.label} {...stat} />
            ))}
          </div>
        </aside>
      </div>

      <QualityPanel quality={result.quality} />

      {method?.kind !== "apstraktivni" && <SentenceMap sentences={result.sentences} />}
    </div>
  );
}
