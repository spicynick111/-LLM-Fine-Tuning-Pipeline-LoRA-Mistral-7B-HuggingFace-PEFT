import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/Navbar";

export const metadata: Metadata = {
  title: "LLM Fine-Tuning Pipeline | LoRA + Mistral + HuggingFace",
  description:
    "Interactive LLM fine-tuning pipeline with LoRA, PEFT, Mistral 7B — compare base vs fine-tuned models, visualize training metrics, and explore domain-specific AI.",
  keywords: ["LLM", "fine-tuning", "LoRA", "PEFT", "Mistral", "HuggingFace", "AI", "machine learning"],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="scroll-smooth">
      <body className="antialiased">
        <div className="fixed inset-0 bg-grid pointer-events-none z-0" />
        <div className="relative z-10">
          <Navbar />
          <main>{children}</main>
        </div>
      </body>
    </html>
  );
}
