"use client";

import { Check, ChevronDown, ChevronUp, Copy, Download } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";

const COLLAPSED_HEIGHT = 320;
const COLLAPSE_THRESHOLD = COLLAPSED_HEIGHT + 80;

interface SummaryCardProps {
  summary: string;
  methodName: string;
  methodTag: string;
  ratio: number;
}

export default function SummaryCard({ summary, methodName, methodTag, ratio }: SummaryCardProps) {
  const content = useRef<HTMLParagraphElement>(null);
  const [copied, setCopied] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [tooLong, setTooLong] = useState(false);

  const collapsed = tooLong && !expanded;

  useEffect(() => {
    const element = content.current;
    if (!element) return;

    const observer = new ResizeObserver(() => setTooLong(element.offsetHeight > COLLAPSE_THRESHOLD));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  function toggleExpanded() {
    if (expanded) {
      content.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
    setExpanded(!expanded);
  }

  async function copySummary() {
    await navigator.clipboard.writeText(summary);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  }

  function downloadSummary() {
    const blob = new Blob([summary], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "sazetak.txt";
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <Card raised className="flex flex-[999_1_560px] flex-col">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-200 px-6 py-[18px]">
        <div className="flex flex-wrap items-center gap-2 text-[13px]">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-100 px-2.5 py-1 font-semibold text-brand-700">
            <span className="size-2 rounded-full bg-brand-600" />
            {methodName}
          </span>
          {methodTag && (
            <span className="rounded-full border border-gray-200 px-2.5 py-1 font-medium text-gray-700">{methodTag}</span>
          )}
          <span className="rounded-full border border-gray-200 px-2.5 py-1 font-medium text-gray-700">{ratio}% dužine</span>
        </div>

        <div className="flex gap-2">
          <Button size="sm" onClick={copySummary}>
            {copied ? <Check size={16} /> : <Copy size={16} />}
            {copied ? "Kopirano" : "Kopiraj"}
          </Button>
          <Button size="sm" variant="primary" onClick={downloadSummary}>
            <Download size={16} />
            Preuzmi .txt
          </Button>
        </div>
      </div>

      <div className="relative overflow-hidden" style={collapsed ? { maxHeight: COLLAPSED_HEIGHT } : undefined}>
        <p id="summary-text" ref={content} className="whitespace-pre-line p-6 text-base leading-[1.8] text-gray-800">
          {summary}
        </p>

        {collapsed && (
          <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-32">
            <div className="absolute inset-0 backdrop-blur-[3px] [mask-image:linear-gradient(to_bottom,transparent,black_70%)]" />
            <div className="absolute inset-0 bg-linear-to-b from-transparent via-surface/70 to-surface" />
          </div>
        )}
      </div>

      {tooLong && (
        <div className="flex justify-center px-6 pt-1 pb-5">
          <Button size="xs" aria-controls="summary-text" aria-expanded={expanded} onClick={toggleExpanded}>
            {expanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
            {expanded ? "Prikaži manje" : "Prikaži ceo sažetak"}
          </Button>
        </div>
      )}
    </Card>
  );
}
