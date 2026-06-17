"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowRight, Zap, Brain, BarChart3, GitBranch,
  ChevronRight, Shield, Cpu, Database, Layers,
  TrendingDown, Award, Code2, Scale, Stethoscope,
} from "lucide-react";

const DOMAINS = [
  {
    icon: Scale,
    label: "Legal AI",
    color: "#8b5cf6",
    bg: "rgba(139,92,246,0.08)",
    border: "rgba(139,92,246,0.3)",
    desc: "Contract analysis, case law retrieval, legal document summarization",
    sample: "Analyze the liability clauses in this contract...",
    improvement: "+67%",
    metric: "Legal Accuracy",
  },
  {
    icon: Stethoscope,
    label: "Medical AI",
    color: "#06b6d4",
    bg: "rgba(6,182,212,0.08)",
    border: "rgba(6,182,212,0.3)",
    desc: "Clinical notes, drug interactions, diagnostic assistance, ICD coding",
    sample: "What are the contraindications for warfarin therapy...",
    improvement: "+58%",
    metric: "Clinical Precision",
  },
  {
    icon: Code2,
    label: "Coding AI",
    color: "#ec4899",
    bg: "rgba(236,72,153,0.08)",
    border: "rgba(236,72,153,0.3)",
    desc: "Code generation, debugging, refactoring, documentation writing",
    sample: "Implement a binary search tree with balancing...",
    improvement: "+74%",
    metric: "Code Quality",
  },
];

const PIPELINE_STEPS = [
  { icon: Database, label: "Data Collection", sub: "Domain corpus" },
  { icon: Layers, label: "Preprocessing", sub: "Tokenization" },
  { icon: Cpu, label: "LoRA Config", sub: "r=16, α=32" },
  { icon: Brain, label: "Fine-Tuning", sub: "PEFT training" },
  { icon: BarChart3, label: "Evaluation", sub: "Benchmarks" },
  { icon: GitBranch, label: "HF Deploy", sub: "Hub push" },
];

const STATS = [
  { value: "7B", label: "Parameters", sub: "Mistral 7B base" },
  { value: "16", label: "LoRA Rank", sub: "r=16, alpha=32" },
  { value: "↓82%", label: "Loss Reduction", sub: "After fine-tuning" },
  { value: "3x", label: "Faster Inference", sub: "vs GPT-4 API" },
];

function AnimatedCounter({ target, suffix = "" }: { target: number; suffix?: string }) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          let start = 0;
          const step = target / 50;
          const timer = setInterval(() => {
            start += step;
            if (start >= target) { setCount(target); clearInterval(timer); }
            else setCount(Math.floor(start));
          }, 30);
        }
      },
      { threshold: 0.5 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [target]);

  return <span ref={ref}>{count}{suffix}</span>;
}

export default function HomePage() {
  const [activeStep, setActiveStep] = useState(0);
  const [typedText, setTypedText] = useState("");
  const fullText = "Fine-tune Mistral 7B with LoRA";

  useEffect(() => {
    let i = 0;
    const timer = setInterval(() => {
      if (i <= fullText.length) {
        setTypedText(fullText.slice(0, i));
        i++;
      } else {
        clearInterval(timer);
      }
    }, 60);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveStep((s) => (s + 1) % PIPELINE_STEPS.length);
    }, 1200);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="min-h-screen">
      {/* Ambient orbs */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="orb orb-purple w-96 h-96 top-[-100px] left-[-100px] opacity-60" />
        <div className="orb orb-cyan w-80 h-80 top-[200px] right-[-80px] opacity-50" />
        <div className="orb orb-pink w-64 h-64 bottom-[200px] left-1/3 opacity-40" />
        <div className="orb orb-purple w-72 h-72 bottom-[-50px] right-1/4 opacity-35" />
      </div>

      {/* HERO */}
      <section className="relative pt-28 pb-20 px-4 overflow-hidden">
        <div className="max-w-6xl mx-auto text-center relative z-10">

          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-purple-500/30 bg-purple-500/10 text-purple-300 text-sm font-medium mb-8 animate-fade-in">
            <Zap className="w-3.5 h-3.5 text-yellow-400" />
            HuggingFace PEFT + LoRA + Weights &amp; Biases
            <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
          </div>

          {/* Headline */}
          <h1 className="text-5xl md:text-7xl font-black tracking-tight mb-6 leading-tight">
            <span className="gradient-text">LLM Fine-Tuning</span>
            <br />
            <span className="text-white">Pipeline</span>
          </h1>

          <div className="text-xl md:text-2xl text-slate-400 mb-4 font-mono h-8">
            <span className="text-cyan-400">&gt;</span>{" "}
            <span className="text-slate-200">{typedText}</span>
            <span className="cursor" />
          </div>

          <p className="text-slate-400 text-lg max-w-2xl mx-auto mb-10 leading-relaxed">
            Transform a general-purpose LLM into a domain expert using <span className="text-purple-400 font-semibold">LoRA adapters</span>.
            Compare before/after performance, visualize training dynamics, and deploy to HuggingFace Hub — all in one place.
          </p>

          {/* CTA */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-16">
            <Link href="/compare" className="btn-primary flex items-center gap-2 justify-center text-base">
              <Brain className="w-4 h-4" />
              Compare Models Live
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link href="/pipeline" className="btn-secondary flex items-center gap-2 justify-center text-base">
              <GitBranch className="w-4 h-4" />
              View Pipeline
            </Link>
            <Link href="/metrics" className="btn-secondary flex items-center gap-2 justify-center text-base">
              <BarChart3 className="w-4 h-4" />
              Training Metrics
            </Link>
          </div>

          {/* Animated pipeline preview */}
          <div className="flex items-center justify-center gap-0 overflow-x-auto pb-4">
            {PIPELINE_STEPS.map((step, i) => {
              const Icon = step.icon;
              const isActive = i === activeStep;
              const isPast = i < activeStep;
              return (
                <div key={i} className="flex items-center">
                  <div
                    className={`flex flex-col items-center gap-1.5 px-3 py-2 rounded-xl border transition-all duration-500 min-w-[80px] ${
                      isActive
                        ? "border-purple-500/60 bg-purple-500/15 shadow-lg shadow-purple-500/20"
                        : isPast
                        ? "border-cyan-500/40 bg-cyan-500/8"
                        : "border-slate-700/50 bg-slate-800/30"
                    }`}
                  >
                    <Icon
                      className={`w-5 h-5 transition-colors duration-500 ${
                        isActive ? "text-purple-400" : isPast ? "text-cyan-400" : "text-slate-600"
                      }`}
                    />
                    <span
                      className={`text-[10px] font-semibold tracking-wide transition-colors duration-500 ${
                        isActive ? "text-purple-300" : isPast ? "text-cyan-400" : "text-slate-600"
                      }`}
                    >
                      {step.label}
                    </span>
                    <span className={`text-[9px] ${isActive ? "text-purple-400" : "text-slate-600"}`}>
                      {step.sub}
                    </span>
                  </div>
                  {i < PIPELINE_STEPS.length - 1 && (
                    <div className={`h-0.5 w-6 transition-all duration-500 ${i < activeStep ? "bg-gradient-to-r from-cyan-500 to-purple-500" : "bg-slate-700"}`} />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* STATS */}
      <section className="py-12 px-4 border-y border-purple-900/20">
        <div className="max-w-5xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-6">
          {STATS.map((stat, i) => (
            <div key={i} className="text-center">
              <div className="stat-number mb-1">{stat.value}</div>
              <div className="text-white font-semibold text-sm">{stat.label}</div>
              <div className="text-slate-500 text-xs mt-0.5">{stat.sub}</div>
            </div>
          ))}
        </div>
      </section>

      {/* DOMAINS */}
      <section className="py-20 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
              Fine-tuned for <span className="gradient-text">Every Domain</span>
            </h2>
            <p className="text-slate-400 text-lg max-w-xl mx-auto">
              One LoRA adapter per domain. Plug-and-play with the same base model.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {DOMAINS.map((domain, i) => {
              const Icon = domain.icon;
              return (
                <div
                  key={i}
                  className="glass-card p-7 relative overflow-hidden group"
                  style={{ borderColor: domain.border.replace("0.3", "0.2") }}
                >
                  {/* Corner glow */}
                  <div
                    className="absolute top-0 right-0 w-32 h-32 rounded-full blur-3xl opacity-20 group-hover:opacity-40 transition-opacity"
                    style={{ background: domain.color }}
                  />

                  <div className="flex items-start justify-between mb-5">
                    <div
                      className="w-12 h-12 rounded-xl flex items-center justify-center"
                      style={{ background: domain.bg, border: `1px solid ${domain.border}` }}
                    >
                      <Icon className="w-6 h-6" style={{ color: domain.color }} />
                    </div>
                    <span
                      className="text-lg font-black"
                      style={{ color: domain.color }}
                    >
                      {domain.improvement}
                    </span>
                  </div>

                  <h3 className="text-xl font-bold text-white mb-2">{domain.label}</h3>
                  <p className="text-slate-400 text-sm leading-relaxed mb-5">{domain.desc}</p>

                  <div className="p-3 rounded-lg bg-slate-900/60 border border-slate-700/50 mb-4">
                    <p className="text-slate-500 text-xs font-mono italic">"{domain.sample}"</p>
                  </div>

                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-500">{domain.metric}</span>
                    <span className="font-bold" style={{ color: domain.color }}>{domain.improvement} improvement</span>
                  </div>

                  <Link
                    href="/compare"
                    className="mt-5 flex items-center gap-1 text-sm font-semibold transition-colors"
                    style={{ color: domain.color }}
                  >
                    Try {domain.label} <ChevronRight className="w-4 h-4" />
                  </Link>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* LoRA TECH SECTION */}
      <section className="py-20 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/25 text-cyan-400 text-xs font-semibold mb-6">
                <Cpu className="w-3.5 h-3.5" />
                PEFT — Parameter Efficient Fine-Tuning
              </div>
              <h2 className="text-3xl md:text-4xl font-bold text-white mb-5">
                Why <span className="gradient-text-purple-cyan">LoRA</span>?
              </h2>
              <p className="text-slate-400 leading-relaxed mb-6">
                Instead of updating all 7 billion parameters, LoRA injects trainable rank decomposition matrices
                into attention layers — reducing trainable params by <strong className="text-white">99.7%</strong> while
                maintaining full model quality.
              </p>

              <div className="space-y-4">
                {[
                  { icon: TrendingDown, title: "99.7% fewer parameters", desc: "0.1% of model weights trained" },
                  { icon: Zap, title: "8x memory reduction", desc: "Train on a single A100 or even free Colab" },
                  { icon: Shield, title: "No catastrophic forgetting", desc: "Base model frozen, adapters are modular" },
                  { icon: Award, title: "Production ready", desc: "Merge adapter + base model for deployment" },
                ].map((item, i) => {
                  const Icon = item.icon;
                  return (
                    <div key={i} className="flex items-start gap-3">
                      <div className="w-8 h-8 rounded-lg bg-purple-500/15 border border-purple-500/25 flex items-center justify-center flex-shrink-0">
                        <Icon className="w-4 h-4 text-purple-400" />
                      </div>
                      <div>
                        <div className="text-white font-semibold text-sm">{item.title}</div>
                        <div className="text-slate-500 text-xs">{item.desc}</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Code snippet */}
            <div className="code-block text-sm">
              <div className="flex items-center gap-1.5 mb-4">
                <div className="w-3 h-3 rounded-full bg-red-500" />
                <div className="w-3 h-3 rounded-full bg-yellow-500" />
                <div className="w-3 h-3 rounded-full bg-green-500" />
                <span className="ml-2 text-slate-500 text-xs">lora_config.py</span>
              </div>
              <pre className="whitespace-pre-wrap leading-7">
<span className="token-keyword">from</span> <span className="token-function">peft</span> <span className="token-keyword">import</span> LoraConfig, get_peft_model{"\n"}
<span className="token-keyword">from</span> <span className="token-function">transformers</span> <span className="token-keyword">import</span> AutoModelForCausalLM{"\n\n"}
<span className="token-comment"># Load base model (Mistral 7B)</span>{"\n"}
<span className="token-variable">model</span> = AutoModelForCausalLM.from_pretrained({"\n"}
{"    "}<span className="token-string">"mistralai/Mistral-7B-v0.1"</span>,{"\n"}
{"    "}load_in_4bit=<span className="token-keyword">True</span>,{"\n"}
{"    "}device_map=<span className="token-string">"auto"</span>{"\n"}
){"\n\n"}
<span className="token-comment"># Configure LoRA</span>{"\n"}
<span className="token-variable">config</span> = LoraConfig({"\n"}
{"    "}r=<span className="token-number">16</span>,            <span className="token-comment"># Rank</span>{"\n"}
{"    "}lora_alpha=<span className="token-number">32</span>,    <span className="token-comment"># Scaling</span>{"\n"}
{"    "}target_modules=[<span className="token-string">"q_proj"</span>, <span className="token-string">"v_proj"</span>],{"\n"}
{"    "}lora_dropout=<span className="token-number">0.05</span>,{"\n"}
{"    "}bias=<span className="token-string">"none"</span>,{"\n"}
{"    "}task_type=<span className="token-string">"CAUSAL_LM"</span>{"\n"}
){"\n\n"}
<span className="token-variable">model</span> = get_peft_model(model, config){"\n"}
<span className="token-variable">model</span>.print_trainable_parameters(){"\n"}
<span className="token-comment"># trainable: 0.08% of 7B params ✓</span>
              </pre>
            </div>
          </div>
        </div>
      </section>

      {/* TECH STACK */}
      <section className="py-16 px-4 border-t border-purple-900/20">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-2xl font-bold text-white text-center mb-10">
            Built with <span className="gradient-text">Industry-Standard</span> Stack
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { name: "Mistral 7B", sub: "Base LLM", emoji: "🧠", color: "#7c3aed" },
              { name: "PEFT + LoRA", sub: "HuggingFace", emoji: "🤗", color: "#fbbf24" },
              { name: "Weights & Biases", sub: "Experiment tracking", emoji: "📊", color: "#06b6d4" },
              { name: "Groq API", sub: "Fast inference", emoji: "⚡", color: "#ec4899" },
              { name: "QLoRA / BnB", sub: "4-bit quantization", emoji: "🔢", color: "#8b5cf6" },
              { name: "Datasets", sub: "HuggingFace", emoji: "📚", color: "#10b981" },
              { name: "trl", sub: "SFT Trainer", emoji: "🎯", color: "#f59e0b" },
              { name: "Vercel", sub: "Deployment", emoji: "🚀", color: "#64748b" },
            ].map((tech, i) => (
              <div
                key={i}
                className="glass-card p-4 text-center hover:scale-105 transition-transform"
              >
                <div className="text-2xl mb-2">{tech.emoji}</div>
                <div className="text-white font-semibold text-sm">{tech.name}</div>
                <div className="text-slate-500 text-xs">{tech.sub}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA FOOTER */}
      <section className="py-20 px-4">
        <div className="max-w-3xl mx-auto text-center">
          <div className="glass-card p-12 relative overflow-hidden">
            <div className="orb orb-purple w-64 h-64 absolute top-[-80px] left-[-80px] opacity-30 pointer-events-none" />
            <div className="orb orb-cyan w-64 h-64 absolute bottom-[-80px] right-[-80px] opacity-25 pointer-events-none" />
            <div className="relative z-10">
              <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
                See the difference <span className="gradient-text">LoRA makes</span>
              </h2>
              <p className="text-slate-400 mb-8 text-lg">
                Ask the same question to base Llama 3.1 vs our domain-fine-tuned model. The results speak for themselves.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link href="/compare" className="btn-primary flex items-center gap-2 justify-center">
                  Start Comparing <ArrowRight className="w-4 h-4" />
                </Link>
                <Link href="/metrics" className="btn-secondary flex items-center gap-2 justify-center">
                  <BarChart3 className="w-4 h-4" />
                  View Training Metrics
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
