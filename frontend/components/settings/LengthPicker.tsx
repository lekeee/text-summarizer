const MIN = 10;
const MAX = 60;

const PRESETS = [
  { label: "Kratak", value: 15 },
  { label: "Srednji", value: 30 },
  { label: "Detaljan", value: 45 },
];

interface LengthPickerProps {
  value: number;
  onChange: (ratio: number) => void;
  targetSentences: number;
  targetWords: number;
}

export default function LengthPicker({ value, onChange, targetSentences, targetWords }: LengthPickerProps) {
  return (
    <div className="flex flex-col gap-3.5">
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor="summary-length" className="text-sm font-semibold">
          Dužina sažetka
        </label>
        <span className="text-sm text-gray-600">
          ≈ {targetSentences} rečenica · {targetWords} reči
        </span>
      </div>

      <div className="flex flex-wrap gap-2">
        {PRESETS.map((preset) => {
          const active = value === preset.value;
          return (
            <button
              key={preset.value}
              type="button"
              aria-pressed={active}
              onClick={() => onChange(preset.value)}
              className={`flex min-h-9 items-center gap-1.5 rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors ${
                active ? "border-gray-900 bg-gray-900 text-surface" : "border-gray-300 bg-surface text-gray-700 hover:bg-gray-50"
              }`}
            >
              {preset.label}
              <span className={active ? "text-gray-300" : "text-gray-500"}>{preset.value}%</span>
            </button>
          );
        })}
      </div>

      <div className="relative pt-[30px]">
        <span
          className="absolute top-0 -translate-x-1/2 rounded-md bg-gray-900 px-2 py-[3px] text-xs font-semibold whitespace-nowrap text-surface"
          style={{ left: `${((value - MIN) / (MAX - MIN)) * 100}%` }}
        >
          {value}%
        </span>
        <input
          id="summary-length"
          type="range"
          min={MIN}
          max={MAX}
          step={5}
          value={value}
          onChange={(event) => onChange(Number(event.target.value))}
          className="m-0 h-6 w-full accent-brand-600"
        />
        <div className="mt-1 flex justify-between text-xs text-gray-500">
          <span>{MIN}%</span>
          <span>{MAX}% originala</span>
        </div>
      </div>
    </div>
  );
}
