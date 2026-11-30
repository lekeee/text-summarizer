import { Check, X } from "lucide-react";
import type { UploadState } from "@/context/SummarizerContext";
import { formatFileSize } from "@/lib/format";

const BADGE_COLORS: Record<string, string> = {
  PDF: "bg-danger-600",
  DOCX: "bg-brand-600",
};

export default function UploadedFile({ upload }: { upload: UploadState }) {
  const extension = upload.name.split(".").pop()?.toUpperCase() ?? "";
  const failed = upload.status === "error";

  return (
    <div className="flex animate-fade-up items-center gap-3.5 rounded-[14px] border border-gray-200 px-4 py-3.5">
      <span className="flex size-10 shrink-0 items-end justify-center rounded-lg bg-gray-100 pb-1.5">
        <span className={`rounded-[3px] px-1 py-0.5 text-[9px] font-bold text-white ${BADGE_COLORS[extension] ?? "bg-gray-600"}`}>
          {extension}
        </span>
      </span>

      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <div className="flex justify-between gap-3 text-sm">
          <span className="truncate font-semibold">{upload.name}</span>
          <span className="shrink-0 text-gray-600">
            {formatFileSize(upload.size)} · {upload.progress}%
          </span>
        </div>
        <div className="h-1.5 overflow-hidden rounded-[3px] bg-gray-200">
          <div
            className={`h-full rounded-[3px] transition-[width] duration-150 ${failed ? "bg-danger-600" : "bg-brand-600"}`}
            style={{ width: `${upload.progress}%` }}
          />
        </div>
        {upload.message && (
          <span className={`text-xs ${failed ? "text-danger-700" : "text-gray-600"}`}>{upload.message}</span>
        )}
      </div>

      {upload.status === "done" && (
        <span className="flex size-[22px] shrink-0 items-center justify-center rounded-full bg-brand-600">
          <Check size={12} strokeWidth={3.5} className="text-white" />
        </span>
      )}
      {failed && (
        <span className="flex size-[22px] shrink-0 items-center justify-center rounded-full bg-danger-600">
          <X size={12} strokeWidth={3.5} className="text-white" />
        </span>
      )}
    </div>
  );
}
