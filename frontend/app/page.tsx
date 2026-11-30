import SummarizerApp from "@/components/SummarizerApp";
import { SummarizerProvider } from "@/context/SummarizerContext";

export default function Home() {
  return (
    <SummarizerProvider>
      <SummarizerApp />
    </SummarizerProvider>
  );
}
