import type { Metadata } from "next";
import EvaluationApp from "@/components/evaluation/EvaluationApp";

export const metadata: Metadata = {
  title: "Evaluacija · Sistem za sažimanje teksta",
};

export default function EvaluationPage() {
  return <EvaluationApp />;
}
