"use client";

import { ArrowLeft } from "lucide-react";
import Alert from "@/components/ui/Alert";
import Button from "@/components/ui/Button";
import WizardFooter from "@/components/layout/WizardFooter";
import { useSummarizer } from "@/context/SummarizerContext";
import { useTextStats } from "@/hooks/useTextStats";
import LengthPicker from "./LengthPicker";
import MethodCard from "./MethodCard";

export default function SettingsStep() {
  const { text, methods, methodId, setMethodId, ratio, setRatio, selectedMethod, summarizeError, goToInput, generate } =
    useSummarizer();
  const { words, sentences } = useTextStats(text);

  const targetSentences = Math.max(1, Math.round((sentences * ratio) / 100));
  const targetWords = Math.round((words * ratio) / 100);
  const canGenerate = selectedMethod?.available ?? false;

  return (
    <>
      <div className="flex animate-fade-up flex-col gap-6 px-5 pt-6 pb-7 sm:px-7">
        <div className="flex flex-col gap-1">
          <h2 className="text-[22px] font-semibold">Kako želite da sažmete?</h2>
          <span className="text-[15px] text-gray-600">{words} reči spremno za obradu. Izaberite metod i dužinu sažetka.</span>
        </div>

        <fieldset>
          <legend className="mb-3 text-sm font-semibold">Metod</legend>
          {methods.length > 0 ? (
            <div className="flex flex-wrap gap-3">
              {methods.map((method) => (
                <MethodCard
                  key={method.id}
                  method={method}
                  selected={method.id === methodId}
                  onSelect={() => setMethodId(method.id)}
                />
              ))}
            </div>
          ) : (
            <p className="text-sm text-gray-600">Lista metoda nije učitana.</p>
          )}
        </fieldset>

        <LengthPicker value={ratio} onChange={setRatio} targetSentences={targetSentences} targetWords={targetWords} />

        {summarizeError && <Alert message={summarizeError} />}
      </div>

      <WizardFooter>
        <Button onClick={goToInput}>
          <ArrowLeft size={16} strokeWidth={2.4} />
          Nazad
        </Button>
        <Button variant="primary" disabled={!canGenerate} onClick={generate}>
          Generiši sažetak
        </Button>
      </WizardFooter>
    </>
  );
}
