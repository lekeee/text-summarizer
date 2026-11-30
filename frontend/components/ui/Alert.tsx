import { CircleAlert, Hourglass } from "lucide-react";

interface AlertProps {
  message: string;
  tone?: "error" | "info";
  actionLabel?: string;
  onAction?: () => void;
}

export default function Alert({ message, tone = "error", actionLabel, onAction }: AlertProps) {
  const isError = tone === "error";

  return (
    <div
      role={isError ? "alert" : "status"}
      className={`flex flex-wrap items-center gap-3 rounded-xl border px-4 py-3 text-sm ${
        isError ? "border-danger-600/20 bg-danger-50 text-danger-700" : "border-brand-600/20 bg-brand-50 text-brand-700"
      }`}
    >
      {isError ? <CircleAlert size={18} className="shrink-0" /> : <Hourglass size={18} className="shrink-0" />}
      <span className="flex-1">{message}</span>
      {actionLabel && (
        <button type="button" className="font-semibold underline underline-offset-2" onClick={onAction}>
          {actionLabel}
        </button>
      )}
    </div>
  );
}
