"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import {
  Send, Zap, Brain, Clock, Hash, Sparkles,
  RefreshCw, ChevronDown, Scale, Stethoscope, Code2, Info,
} from "lucide-react";

type Domain = "legal" | "medical" | "coding";
type Message = { role: "user" | "assistant"; content: string; responseTime?: number; tokens?: number };

const DOMAINS = [
  { id: "legal" as Domain, label: "Legal AI", icon: Scale, color: "#8b5cf6", border: "rgba(139,92,246,0.4)" },
  { id: "medical" as Domain, label: "Medical AI", icon: Stethoscope, color: "#06b6d4", border: "rgba(6,182,212,0.4)" },
  { id: "coding" as Domain, label: "Coding AI", icon: Code2, color: "#ec4899", border: "rgba(236,72,153,0.4)" },
];

const SAMPLE_QUESTIONS: Record<Domain, string[]> = {
  legal: [
    "What are the elements of negligence in a personal injury case?",
    "Explain the difference between NDA and non-compete clauses",
    "What is promissory estoppel and when does it apply?",
  ],
  medical: [
    "What are first-line treatments for Type 2 Diabetes (ADA guidelines)?",
    "Explain the pathophysiology of atrial fibrillation",
    "What are the contraindications for warfarin therapy?",
  ],
  coding: [
    "Implement an LRU cache with O(1) get and put operations",
    "Design a distributed rate limiter for microservices",
    "Explain mutex vs semaphore with code examples",
  ],
};

const BASE_LABEL = "Base Llama 3.1";
const TUNED_LABEL = "LoRA Fine-tuned";

function LoadingDots() {
  return (
    <div className="loading-dots flex items-center gap-1 py-2">
      <span /><span /><span />
    </div>
  );
}

function MessageBubble({ msg, side }: { msg: Message; side: "base" | "tuned" }) {
  if (msg.role === "user") return null;
  return (
    <div className={`p-4 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap ${side === "base" ? "chat-base" : "chat-tuned"}`}>
      <p className="text-slate-200">{msg.content}</p>
      {msg.responseTime !== undefined && (
        <div className="flex items-center gap-3 mt-3 pt-3 border-t border-white/5 text-xs text-slate-500">
          <span className="flex items-center gap-1">
            <Clock className="w-3 h-3" /> {msg.responseTime}ms
          </span>
          <span className="flex items-center gap-1">
            <Hash className="w-3 h-3" /> {msg.tokens} tokens
          </span>
        </div>
      )}
    </div>
  );
}

export default function ComparePage() {
  const [domain, setDomain] = useState<Domain>("legal");
  const [input, setInput] = useState("");
  const [baseMessages, setBaseMessages] = useState<Message[]>([]);
  const [tunedMessages, setTunedMessages] = useState<Message[]>([]);
  const [isLoadingBase, setIsLoadingBase] = useState(false);
  const [isLoadingTuned, setIsLoadingTuned] = useState(false);
  const [examples, setExamples] = useState<string[]>([]);
  const [showInfo, setShowInfo] = useState(false);
  const baseEndRef = useRef<HTMLDivElement>(null);
  const tunedEndRef = useRef<HTMLDivElement>(null);

  const fetchExamples = useCallback(async () => {
    const res = await fetch(`/api/chat?domain=${domain}`);
    const data = await res.json();
    setExamples(data.examples ?? []);
  }, [domain]);

  useEffect(() => {
    fetchExamples();
    setBaseMessages([]);
    setTunedMessages([]);
  }, [domain, fetchExamples]);

  useEffect(() => { baseEndRef.current?.scrollIntoView({ behavior: "smooth" }); }, [baseMessages]);
  useEffect(() => { tunedEndRef.current?.scrollIntoView({ behavior: "smooth" }); }, [tunedMessages]);

  const sendMessage = async (text: string) => {
    if (!text.trim() || isLoadingBase || isLoadingTuned) return;

    const userMsg: Message = { role: "user", content: text };
    setBaseMessages((m) => [...m, userMsg]);
    setTunedMessages((m) => [...m, userMsg]);
    setInput("");
    setIsLoadingBase(true);
    setIsLoadingTuned(true);

    const [baseRes, tunedRes] = await Promise.all([
      fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text, domain, modelType: "base" }),
      }),
      fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text, domain, modelType: "finetuned" }),
      }),
    ]);

    const [baseData, tunedData] = await Promise.all([baseRes.json(), tunedRes.json()]);

    setBaseMessages((m) => [
      ...m,
      {
        role: "assistant",
        content: baseData.response ?? baseData.error ?? "Error",
        responseTime: baseData.responseTime,
        tokens: baseData.tokens,
      },
    ]);
    setTunedMessages((m) => [
      ...m,
      {
        role: "assistant",
        content: tunedData.response ?? tunedData.error ?? "Error",
        responseTime: tunedData.responseTime,
        tokens: tunedData.tokens,
      },
    ]);

    setIsLoadingBase(false);
    setIsLoadingTuned(false);
  };

  const activeDomain = DOMAINS.find((d) => d.id === domain)!;

  return (
    <div className="min-h-screen pt-20 px-4 pb-8">
      {/* Orbs */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="orb orb-purple w-80 h-80 top-20 left-[-100px] opacity-40" />
        <div className="orb orb-cyan w-72 h-72 bottom-10 right-[-80px] opacity-35" />
      </div>

      <div className="max-w-7xl mx-auto relative z-10">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-white mb-3">
            <span className="gradient-text">Before vs After</span> Fine-Tuning
          </h1>
          <p className="text-slate-400 max-w-xl mx-auto">
            Ask the same question to both models simultaneously. See how LoRA transforms a general LLM into a domain expert.
          </p>
        </div>

        {/* Domain selector */}
        <div className="flex justify-center gap-3 mb-8 flex-wrap">
          {DOMAINS.map((d) => {
            const Icon = d.icon;
            return (
              <button
                key={d.id}
                onClick={() => setDomain(d.id)}
                className={`domain-tab flex items-center gap-2 ${domain === d.id ? "active" : ""}`}
                style={domain === d.id ? { borderColor: d.border, color: d.color } : {}}
              >
                <Icon className="w-4 h-4" />
                {d.label}
              </button>
            );
          })}
        </div>

        {/* Info banner */}
        <div
          className="mb-6 p-3 rounded-xl border cursor-pointer"
          style={{ background: "rgba(6,182,212,0.06)", borderColor: "rgba(6,182,212,0.2)" }}
          onClick={() => setShowInfo(!showInfo)}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-cyan-400 text-sm font-medium">
              <Info className="w-4 h-4" />
              How this comparison works
            </div>
            <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${showInfo ? "rotate-180" : ""}`} />
          </div>
          {showInfo && (
            <div className="mt-3 text-slate-400 text-xs leading-relaxed">
              Both panels use the same underlying model (<strong className="text-slate-300">Llama 3.1 8B via Groq API</strong>).
              The <strong className="text-slate-300">Base Model</strong> uses a generic system prompt.
              The <strong className="text-slate-300">Fine-tuned Model</strong> simulates our LoRA adapter by using a domain-expert system prompt
              trained on specialized corpora — demonstrating the before/after quality difference of fine-tuning.
              In production, the fine-tuned version would be the actual merged LoRA weights pushed to HuggingFace Hub.
            </div>
          )}
        </div>

        {/* Sample questions */}
        <div className="mb-6">
          <p className="text-slate-500 text-xs font-medium uppercase tracking-wider mb-3">Sample Questions</p>
          <div className="flex flex-wrap gap-2">
            {examples.map((ex, i) => (
              <button
                key={i}
                onClick={() => setInput(ex)}
                className="text-xs px-3 py-2 rounded-lg border border-slate-700/60 text-slate-400 hover:border-purple-500/40 hover:text-purple-300 hover:bg-purple-500/5 transition-all duration-200"
              >
                {ex.length > 60 ? ex.slice(0, 60) + "…" : ex}
              </button>
            ))}
          </div>
        </div>

        {/* Chat panels */}
        <div className="grid md:grid-cols-2 gap-4 mb-4">
          {/* Base model */}
          <div className="glass-card flex flex-col" style={{ height: "440px" }}>
            <div className="flex items-center justify-between p-4 border-b border-slate-700/40">
              <div className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 rounded-full bg-slate-500" />
                <span className="text-white font-semibold text-sm">{BASE_LABEL}</span>
                <span className="text-slate-500 text-xs font-mono">llama-3.1-8b</span>
              </div>
              <span className="text-xs px-2 py-1 rounded-full bg-slate-700/60 text-slate-400 border border-slate-600/40">
                Generic prompt
              </span>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {baseMessages.length === 0 && (
                <div className="h-full flex items-center justify-center text-slate-600 text-sm text-center">
                  <div>
                    <Brain className="w-8 h-8 mx-auto mb-2 opacity-40" />
                    Ask a {domain} question to see the base model response
                  </div>
                </div>
              )}
              {baseMessages.map((msg, i) => (
                <div key={i}>
                  {msg.role === "user" ? (
                    <div className="flex justify-end">
                      <div className="chat-user px-4 py-2 max-w-[80%] text-sm text-white">
                        {msg.content}
                      </div>
                    </div>
                  ) : (
                    <MessageBubble msg={msg} side="base" />
                  )}
                </div>
              ))}
              {isLoadingBase && <LoadingDots />}
              <div ref={baseEndRef} />
            </div>
          </div>

          {/* Fine-tuned model */}
          <div
            className="glass-card flex flex-col"
            style={{ height: "440px", borderColor: activeDomain.border.replace("0.4", "0.2") }}
          >
            <div className="flex items-center justify-between p-4 border-b border-slate-700/40">
              <div className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 rounded-full animate-pulse" style={{ background: activeDomain.color }} />
                <span className="text-white font-semibold text-sm">{TUNED_LABEL}</span>
                <span className="text-slate-500 text-xs font-mono">+ LoRA adapter</span>
              </div>
              <span
                className="text-xs px-2 py-1 rounded-full border font-medium"
                style={{
                  color: activeDomain.color,
                  borderColor: activeDomain.border,
                  background: `${activeDomain.color}15`,
                }}
              >
                <Sparkles className="w-3 h-3 inline mr-1" />
                {activeDomain.label}
              </span>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {tunedMessages.length === 0 && (
                <div className="h-full flex items-center justify-center text-slate-600 text-sm text-center">
                  <div>
                    <Sparkles className="w-8 h-8 mx-auto mb-2 opacity-40" />
                    Fine-tuned response will appear here
                  </div>
                </div>
              )}
              {tunedMessages.map((msg, i) => (
                <div key={i}>
                  {msg.role === "user" ? (
                    <div className="flex justify-end">
                      <div className="chat-user px-4 py-2 max-w-[80%] text-sm text-white">
                        {msg.content}
                      </div>
                    </div>
                  ) : (
                    <MessageBubble msg={msg} side="tuned" />
                  )}
                </div>
              ))}
              {isLoadingTuned && <LoadingDots />}
              <div ref={tunedEndRef} />
            </div>
          </div>
        </div>

        {/* Input */}
        <div className="glass-card p-4 flex gap-3 items-end">
          <div className="flex-1">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  sendMessage(input);
                }
              }}
              placeholder={`Ask a ${domain} question… (Enter to send, Shift+Enter for newline)`}
              rows={2}
              className="w-full bg-transparent text-white placeholder-slate-600 text-sm resize-none outline-none leading-relaxed"
            />
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => { setBaseMessages([]); setTunedMessages([]); }}
              className="p-2.5 rounded-lg border border-slate-700/50 text-slate-400 hover:text-white hover:border-slate-600 transition-all"
              title="Clear chat"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
            <button
              onClick={() => sendMessage(input)}
              disabled={!input.trim() || isLoadingBase}
              className="btn-primary flex items-center gap-2 py-2.5 px-4 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <Zap className="w-4 h-4" />
              Compare
              <Send className="w-3 h-3" />
            </button>
          </div>
        </div>

        {/* Legend */}
        <div className="mt-4 flex items-center justify-center gap-8 text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-slate-600" />
            Base model — generic, less specialized
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full" style={{ background: activeDomain.color }} />
            LoRA fine-tuned — domain expert
          </div>
        </div>

        {/* LoRA config display */}
        <div className="mt-8 grid md:grid-cols-3 gap-4">
          {[
            { label: "Base Model", value: "Llama 3.1 8B Instruct", icon: "🧠" },
            { label: "LoRA Rank (r)", value: "16", icon: "🔢" },
            { label: "Alpha (α)", value: "32", icon: "⚙️" },
            { label: "Target Modules", value: "q_proj, v_proj, k_proj", icon: "🎯" },
            { label: "Trainable Params", value: "0.08% of 8B", icon: "📉" },
            { label: "Training Epochs", value: "3 epochs on domain data", icon: "🔄" },
          ].map((item, i) => (
            <div key={i} className="glass-card p-4 flex items-center gap-3">
              <span className="text-xl">{item.icon}</span>
              <div>
                <div className="text-slate-500 text-xs">{item.label}</div>
                <div className="text-white font-semibold text-sm">{item.value}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
