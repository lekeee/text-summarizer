import type { ReactNode } from "react";

export default function WizardFooter({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-200 px-5 py-[18px] sm:px-7">
      {children}
    </div>
  );
}
