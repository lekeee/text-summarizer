interface TextInputProps {
  value: string;
  onChange: (text: string) => void;
}

export default function TextInput({ value, onChange }: TextInputProps) {
  return (
    <div className="overflow-hidden rounded-[14px] border border-gray-300 shadow-xs focus-within:border-brand-600">
      <label htmlFor="document-text" className="sr-only">
        Tekst dokumenta
      </label>
      <textarea
        id="document-text"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Nalepite tekst na srpskom (latinica ili ćirilica)…"
        className="block min-h-[230px] w-full resize-y bg-transparent p-4 text-[15px] leading-[1.65] text-gray-900 outline-none placeholder:text-gray-400"
      />
    </div>
  );
}
