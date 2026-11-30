"use client";

import { useEffect } from "react";
import InputStep from "@/components/input/InputStep";
import Header from "@/components/layout/Header";
import WizardCard from "@/components/layout/WizardCard";
import LoadingView from "@/components/loading/LoadingView";
import ResultView from "@/components/result/ResultView";
import SettingsStep from "@/components/settings/SettingsStep";
import Alert from "@/components/ui/Alert";
import { useSummarizer } from "@/context/SummarizerContext";

export default function SummarizerApp() {
  const { screen, result, selectedMethod, methodsError, serverWaking, retryMethods, goToSettings, restart } =
    useSummarizer();
  const inWizard = screen === "input" || screen === "settings";

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [screen]);

  return (
    <div className="flex min-h-screen flex-col">
      <Header />

      <main className="mx-auto flex w-full max-w-[1200px] flex-1 flex-col gap-6 px-4 pt-4 pb-16 sm:px-6">
        {serverWaking && (
          <Alert
            tone="info"
            message="Server se pokreće posle neaktivnosti. Prvi zahtev može da potraje do jednog minuta."
          />
        )}
        {methodsError && <Alert message={methodsError} actionLabel="Pokušaj ponovo" onAction={retryMethods} />}

        {inWizard && (
          <div className="flex flex-col items-center gap-7 pt-6">
            <div className="flex max-w-[640px] flex-col gap-2.5 text-center">
              <h1 className="text-[clamp(28px,4vw,40px)] leading-tight font-bold tracking-tight">
                Manje reči, isti smisao
              </h1>
              <p className="text-base leading-relaxed text-gray-600">
                U dva koraka: dodajte tekst, izaberite metod. Ostalo radi sistem.
              </p>
            </div>

            <WizardCard step={screen === "input" ? 0 : 1}>
              {screen === "input" ? <InputStep /> : <SettingsStep />}
            </WizardCard>
          </div>
        )}

        {screen === "loading" && <LoadingView />}

        {screen === "result" && result && (
          <ResultView result={result} method={selectedMethod} onEditSettings={goToSettings} onRestart={restart} />
        )}
      </main>
    </div>
  );
}
