import Link from "next/link";
import Card from "@/components/ui/Card";
import { formatDecimal } from "@/lib/format";
import type { SummaryQuality } from "@/types/summary";
import StatTile from "./StatTile";

export default function QualityPanel({ quality }: { quality: SummaryQuality }) {
  const tiles = [
    {
      label: "Redundansa",
      value: formatDecimal(quality.redundancy, 2),
      hint: "sličnost rečenica u sažetku, manje je bolje",
    },
    {
      label: "Pokrivenost",
      value: `${formatDecimal(quality.coverage * 100, 0)}%`,
      hint: "delova originala zastupljeno u sažetku",
    },
    {
      label: "Nove reči",
      value: `${formatDecimal(quality.novel_bigrams * 100, 0)}%`,
      hint: "parova reči kojih nema u originalu",
    },
  ];

  return (
    <Card className="flex flex-col gap-4 p-5 sm:p-6">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div className="flex flex-col gap-1">
          <h2 className="text-[17px] font-semibold">Kvalitet sažetka</h2>
          <span className="text-sm text-gray-600">Metrike koje ne zahtevaju referentni sažetak.</span>
        </div>
        <Link href="/evaluacija" className="text-sm font-semibold text-brand-600 hover:underline">
          Evaluacija svih metoda
        </Link>
      </div>
      <div className="flex flex-wrap gap-4">
        {tiles.map((tile) => (
          <StatTile key={tile.label} {...tile} />
        ))}
      </div>
    </Card>
  );
}
