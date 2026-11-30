interface StatTileProps {
  label: string;
  value: string;
  hint: string;
}

export default function StatTile({ label, value, hint }: StatTileProps) {
  return (
    <div className="flex flex-[1_1_140px] flex-col gap-1.5 rounded-2xl bg-surface px-[18px] py-4 shadow-panel">
      <span className="text-[13px] text-gray-600">{label}</span>
      <span className="text-2xl font-bold tracking-tight">{value}</span>
      <span className="text-xs text-gray-500">{hint}</span>
    </div>
  );
}
