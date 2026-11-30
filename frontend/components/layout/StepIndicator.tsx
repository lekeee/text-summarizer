interface StepIndicatorProps {
  steps: string[];
  current: number;
}

export default function StepIndicator({ steps, current }: StepIndicatorProps) {
  return (
    <ol className="flex gap-2.5">
      {steps.map((step, index) => (
        <li key={step} className="flex flex-1 flex-col gap-2">
          <div className={`h-1 rounded-sm ${index <= current ? "bg-brand-600" : "bg-gray-200"}`} />
          <span className={`text-xs font-semibold ${index <= current ? "text-gray-900" : "text-gray-500"}`}>
            {index + 1}. {step}
          </span>
        </li>
      ))}
    </ol>
  );
}
