"use client";

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { extractDocument, getMethods, messageOf, summarize } from "@/lib/api";
import { SAMPLE_TEXT } from "@/lib/sampleText";
import type { SummaryMethod, SummaryResult } from "@/types/summary";

export type Screen = "input" | "settings" | "loading" | "result";
export type InputMode = "file" | "text";

export interface UploadState {
  name: string;
  size: number;
  progress: number;
  status: "uploading" | "done" | "error";
  message: string;
}

const LOADING_PHASES: Record<string, string[]> = {
  textrank: ["Delim tekst na rečenice", "Svodim reči na koren", "Gradim graf sličnosti", "Rangiram rečenice (PageRank)"],
  submodular: [
    "Delim tekst na rečenice",
    "Računam TF-IDF vektore",
    "Grupišem rečenice po temama",
    "Biram rečenice bez ponavljanja",
  ],
  llm: ["Pripremam tekst", "Šaljem tekst modelu", "Model čita dokument", "Model piše sažetak"],
};

export function loadingPhasesFor(methodId: string) {
  return LOADING_PHASES[methodId] ?? LOADING_PHASES.textrank;
}

const PHASE_DURATION_MS = 350;
const SLOW_SERVER_MS = 3000;

function wait(milliseconds: number) {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
}

async function whileServerWakes<T>(request: Promise<T>, setWaking: (waking: boolean) => void): Promise<T> {
  const timer = setTimeout(() => setWaking(true), SLOW_SERVER_MS);
  try {
    return await request;
  } finally {
    clearTimeout(timer);
    setWaking(false);
  }
}

function useSummarizerState() {
  const [screen, setScreen] = useState<Screen>("input");
  const [inputMode, setInputMode] = useState<InputMode>("file");
  const [text, setText] = useState("");
  const [upload, setUpload] = useState<UploadState | null>(null);
  const [methods, setMethods] = useState<SummaryMethod[]>([]);
  const [methodsError, setMethodsError] = useState("");
  const [methodId, setMethodId] = useState("textrank");
  const [ratio, setRatio] = useState(30);
  const [loadingPhase, setLoadingPhase] = useState(0);
  const [result, setResult] = useState<SummaryResult | null>(null);
  const [summarizeError, setSummarizeError] = useState("");
  const [serverWaking, setServerWaking] = useState(false);
  const uploadId = useRef(0);

  const selectedMethod = methods.find((method) => method.id === methodId);
  const hasText = text.trim().length > 0;
  const isUploading = upload?.status === "uploading";

  useEffect(() => {
    let ignore = false;
    whileServerWakes(getMethods(), setServerWaking)
      .then((list) => {
        if (!ignore) setMethods(list);
      })
      .catch((error) => {
        if (!ignore) setMethodsError(messageOf(error));
      });
    return () => {
      ignore = true;
    };
  }, []);

  function retryMethods() {
    setMethodsError("");
    whileServerWakes(getMethods(), setServerWaking)
      .then(setMethods)
      .catch((error) => setMethodsError(messageOf(error)));
  }

  async function uploadFile(file: File) {
    const id = ++uploadId.current;
    const updateUpload = (changes: Partial<UploadState>) => {
      if (uploadId.current === id) {
        setUpload((current) => current && { ...current, ...changes });
      }
    };

    setUpload({ name: file.name, size: file.size, progress: 0, status: "uploading", message: "" });
    setText("");

    try {
      const document = await whileServerWakes(
        extractDocument(file, (progress) => updateUpload({ progress })),
        setServerWaking,
      );
      if (uploadId.current !== id) return;

      setText(document.text);
      updateUpload({ progress: 100, status: "done", message: "Tekst je izdvojen iz fajla." });
    } catch (error) {
      updateUpload({ status: "error", message: messageOf(error) });
    }
  }

  function clearInput() {
    uploadId.current++;
    setUpload(null);
    setText("");
  }

  function loadSample() {
    clearInput();
    setText(SAMPLE_TEXT);
    setInputMode("text");
  }

  function goToInput() {
    setScreen("input");
  }

  function goToSettings() {
    if (hasText && !isUploading) {
      setSummarizeError("");
      setScreen("settings");
    }
  }

  async function playLoadingPhases() {
    for (let phase = 1; phase <= loadingPhasesFor(methodId).length; phase++) {
      await wait(PHASE_DURATION_MS);
      setLoadingPhase(phase);
    }
  }

  async function generate() {
    setSummarizeError("");
    setLoadingPhase(0);
    setScreen("loading");

    try {
      const [summary] = await Promise.all([
        whileServerWakes(summarize(text, methodId, ratio), setServerWaking),
        playLoadingPhases(),
      ]);
      setResult(summary);
      setScreen("result");
    } catch (error) {
      setSummarizeError(messageOf(error));
      setScreen("settings");
    }
  }

  function restart() {
    clearInput();
    setResult(null);
    setInputMode("file");
    setScreen("input");
  }

  return {
    screen,
    inputMode,
    setInputMode,
    text,
    setText,
    upload,
    methods,
    methodsError,
    methodId,
    setMethodId,
    ratio,
    setRatio,
    loadingPhase,
    result,
    summarizeError,
    serverWaking,
    selectedMethod,
    hasText,
    isUploading,
    retryMethods,
    uploadFile,
    clearInput,
    loadSample,
    goToInput,
    goToSettings,
    generate,
    restart,
  };
}

type SummarizerContextValue = ReturnType<typeof useSummarizerState>;

const SummarizerContext = createContext<SummarizerContextValue | null>(null);

export function SummarizerProvider({ children }: { children: ReactNode }) {
  const value = useSummarizerState();
  return <SummarizerContext value={value}>{children}</SummarizerContext>;
}

export function useSummarizer() {
  const context = useContext(SummarizerContext);
  if (!context) {
    throw new Error("useSummarizer mora da se koristi unutar SummarizerProvider komponente.");
  }
  return context;
}
