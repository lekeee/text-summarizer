import type { ReactNode } from "react";
import StepIndicator from "./StepIndicator";

const STEPS = ["Tekst", "Metod", "Rezultat"];

interface WizardCardProps {
  step: number;
  children: ReactNode;
}

export default function WizardCard({ step, children }: WizardCardProps) {
  return (
    <div className="w-full max-w-[760px] animate-fade-up overflow-hidden rounded-3xl bg-surface shadow-wizard">
      <div className="px-5 pt-6 sm:px-7">
        <StepIndicator steps={STEPS} current={step} />
      </div>
      {children}
    </div>
  );
}
