import type { ReactNode } from "react";

interface CardProps {
  raised?: boolean;
  className?: string;
  children: ReactNode;
}

export default function Card({ raised = false, className = "", children }: CardProps) {
  return (
    <div className={`min-w-0 rounded-[20px] bg-surface ${raised ? "shadow-panel-lg" : "shadow-panel"} ${className}`}>
      {children}
    </div>
  );
}
