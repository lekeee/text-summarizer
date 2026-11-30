"use client";

import { CloudUpload } from "lucide-react";
import { useState, type ChangeEvent, type DragEvent } from "react";

interface FileDropProps {
  onSelect: (file: File) => void;
}

export default function FileDrop({ onSelect }: FileDropProps) {
  const [dragging, setDragging] = useState(false);

  function handleDragOver(event: DragEvent) {
    event.preventDefault();
    setDragging(true);
  }

  function handleDrop(event: DragEvent) {
    event.preventDefault();
    setDragging(false);
    const file = event.dataTransfer.files[0];
    if (file) onSelect(file);
  }

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (file) onSelect(file);
    event.target.value = "";
  }

  return (
    <label
      htmlFor="document-file"
      onDragOver={handleDragOver}
      onDragLeave={() => setDragging(false)}
      onDrop={handleDrop}
      className={`relative flex min-h-[230px] cursor-pointer flex-col items-center justify-center gap-2.5 overflow-hidden rounded-2xl border-[1.5px] border-dashed px-6 py-8 text-center transition-colors focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-brand-600 ${
        dragging ? "border-brand-600 bg-brand-50" : "border-gray-300 bg-gray-25"
      }`}
    >
      <span
        aria-hidden="true"
        className="absolute top-[22px] right-7 hidden h-[116px] w-[92px] animate-bob flex-col gap-1.5 rounded-[10px] bg-surface p-3 shadow-file sm:flex"
      >
        <span className="block h-3.5 w-[34px] rounded bg-brand-100" />
        <span className="block h-[5px] rounded-[3px] bg-gray-200" />
        <span className="block h-[5px] rounded-[3px] bg-gray-200" />
        <span className="block h-[5px] w-[70%] rounded-[3px] bg-gray-200" />
        <span className="block h-[5px] rounded-[3px] bg-gray-200" />
        <span className="block h-[5px] w-1/2 rounded-[3px] bg-gray-200" />
      </span>

      <span className="flex size-12 items-center justify-center rounded-xl bg-surface shadow-icon">
        <CloudUpload size={22} className="text-gray-700" />
      </span>
      <span className="text-base font-semibold">{dragging ? "Pustite fajl ovde" : "Prevucite dokument ovde"}</span>
      <span className="text-sm text-gray-600">ili kliknite za izbor · TXT, DOCX, PDF · do 10 strana</span>

      <input id="document-file" type="file" accept=".txt,.docx,.pdf" className="sr-only" onChange={handleChange} />
    </label>
  );
}
