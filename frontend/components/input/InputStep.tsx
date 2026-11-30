"use client";

import { ArrowRight, Plus, X } from "lucide-react";
import Button from "@/components/ui/Button";
import WizardFooter from "@/components/layout/WizardFooter";
import { useSummarizer, type InputMode } from "@/context/SummarizerContext";
import { useTextStats } from "@/hooks/useTextStats";
import { formatDecimal } from "@/lib/format";
import FileDrop from "./FileDrop";
import TextInput from "./TextInput";
import UploadedFile from "./UploadedFile";

const MODES: { id: InputMode; label: string }[] = [
  { id: "file", label: "Fajl" },
  { id: "text", label: "Tekst" },
];

export default function InputStep() {
  const {
    inputMode,
    setInputMode,
    text,
    setText,
    upload,
    hasText,
    isUploading,
    uploadFile,
    loadSample,
    clearInput,
    goToSettings,
  } = useSummarizer();
  const { words, sentences, pages } = useTextStats(text);

  return (
    <>
      <div className="flex animate-fade-up flex-col gap-5 px-5 pt-6 pb-7 sm:px-7">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex flex-col gap-1">
            <h2 className="text-[22px] font-semibold">Šta želite da sažmete?</h2>
            <span className="text-[15px] text-gray-600">Nalepite tekst ili učitajte dokument do 10 strana.</span>
          </div>

          <div role="tablist" aria-label="Način unosa" className="flex gap-1 rounded-[10px] border border-gray-200 bg-gray-100 p-1">
            {MODES.map((mode) => (
              <button
                key={mode.id}
                type="button"
                role="tab"
                aria-selected={inputMode === mode.id}
                onClick={() => setInputMode(mode.id)}
                className={`min-h-9 rounded-[7px] px-3.5 py-1.5 text-sm font-semibold transition-colors ${
                  inputMode === mode.id ? "bg-surface text-gray-900 shadow-tab" : "text-gray-600 hover:text-gray-900"
                }`}
              >
                {mode.label}
              </button>
            ))}
          </div>
        </div>

        {inputMode === "file" ? (
          <>
            <FileDrop onSelect={uploadFile} />
            {upload && <UploadedFile upload={upload} />}
          </>
        ) : (
          <TextInput value={text} onChange={setText} />
        )}

        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap gap-2">
            <Button size="xs" onClick={loadSample}>
              <Plus size={14} strokeWidth={2.4} className="text-gray-500" />
              Primer teksta
            </Button>
            {(hasText || upload) && (
              <Button size="xs" onClick={clearInput}>
                <X size={14} strokeWidth={2.4} className="text-gray-500" />
                Obriši
              </Button>
            )}
          </div>
          <span className="text-sm text-gray-600">
            {words} reči · {sentences} rečenica · ≈ {formatDecimal(pages)} str.
          </span>
        </div>
      </div>

      <WizardFooter>
        <span className="text-[13px] text-gray-500">Korak 1 od 2</span>
        <Button variant="primary" disabled={!hasText || isUploading} onClick={goToSettings}>
          Dalje
          <ArrowRight size={16} strokeWidth={2.4} />
        </Button>
      </WizardFooter>
    </>
  );
}
