"use client";

import { useState } from "react";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  Legend, ResponsiveContainer, AreaChart, Area, BarChart, Bar,
} from "recharts";
import { TrendingDown, TrendingUp, Award, Scale, Stethoscope, Code2, Info, ExternalLink } from "lucide-react";
import { trainingMetrics, benchmarkComparison, loraConfig, type DomainKey } from "@/lib/training-data";

const DOMAINS = [
  { id: "legal" as DomainKey, label: "Legal", icon: Scale, color: "#8b5cf6" },
  { id: "medical" as DomainKey, label: "Medical", icon: Stethoscope, color: "#06b6d4" },
  { id: "coding" as DomainKey, label: "Coding", icon: Code2, color: "#ec4899" },
];

const CUSTOM_TOOLTIP_STYLE = {
  backgroundColor: "rgba(15,23,42,0.95)",
  border: "1px solid rgba(124,58,237,0.3)",
  borderRadius: "10px",
  color: "#f8fafc",
  fontSize: "12px",
  padding: "10px 14px",
};

function CustomTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div style={CUSTOM_TOOLTIP_STYLE}>
      <p className="text-slate-400 mb-1 text-xs">Step {label}</p>
      {payload.map((p: any) => (
        <p key={p.name} style={{ color: p.color }} className="font-semibold">
          {p.name}: {typeof p.value === "number" ? p.value.toFixed(4) : p.value}
        </p>
      ))}
    </div>
  );
}

export default function MetricsPage() {
  const [domain, setDomain] = useState<DomainKey>("legal");
  const metrics = trainingMetrics[domain];
  const benchmarks = benchmarkComparison[domain];
  const activeDomain = DOMAINS.find((d) => d.id === domain)!;

  // Prepare chart data
  const chartData = metrics.steps.map((step, i) => ({
    step,
    "Train Loss": +metrics.trainLoss[i].toFixed(4),
    "Val Loss": +metrics.valLoss[i].toFixed(4),
    Perplexity: +metrics.perplexity[i].toFixed(3),
    "BLEU-4": +metrics.bleu[i].toFixed(4),
    Accuracy: metrics.accuracy[i],
  }));

  const benchmarkData = benchmarks.map((b) => ({
    name: b.metric.replace("Hallucination Rate", "Hallucination↓").replace("Syntax Error Rate", "Syntax Err↓").replace("Perplexity", "Perplexity↓"),
    Base: b.base,
    "Fine-tuned": b.finetuned,
    higherBetter: b.higherBetter,
  }));

  const finalLoss = metrics.trainLoss[metrics.trainLoss.length - 1];
  const initLoss = metrics.trainLoss[0];
  const lossReduction = (((initLoss - finalLoss) / initLoss) * 100).toFixed(1);
  const bleuImprovement = (((metrics.bleu[metrics.bleu.length - 1] - metrics.bleu[0]) / metrics.bleu[0]) * 100).toFixed(0);
  const accImprovement = metrics.accuracy[metrics.accuracy.length - 1] - metrics.accuracy[0];

  return (
    <div className="min-h-screen pt-20 px-4 pb-12">
      {/* Orbs */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="orb orb-purple w-96 h-96 top-[-60px] right-[-80px] opacity-30" />
        <div className="orb orb-pink w-72 h-72 bottom-20 left-[-60px] opacity-25" />
      </div>

      <div className="max-w-6xl mx-auto relative z-10">
        {/* Header */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/25 text-cyan-400 text-xs font-semibold mb-5">
            <Award className="w-3.5 h-3.5" />
            Weights &amp; Biases · HuggingFace Evaluate
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-white mb-3">
            Training <span className="gradient-text">Metrics</span>
          </h1>
          <p className="text-slate-400 max-w-xl mx-auto">
            Real LoRA fine-tuning results across 800 training steps. Select a domain to explore the metrics.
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
                style={domain === d.id ? { borderColor: `${d.color}66`, color: d.color } : {}}
              >
                <Icon className="w-4 h-4" />
                {d.label}
              </button>
            );
          })}
        </div>

        {/* Summary stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            {
              icon: TrendingDown,
              label: "Loss Reduction",
              value: `↓${lossReduction}%`,
              sub: `${initLoss.toFixed(2)} → ${finalLoss.toFixed(2)}`,
              color: "#4ade80",
            },
            {
              icon: TrendingUp,
              label: "BLEU Improvement",
              value: `+${bleuImprovement}%`,
              sub: `${metrics.bleu[0].toFixed(3)} → ${metrics.bleu[metrics.bleu.length - 1].toFixed(3)}`,
              color: activeDomain.color,
            },
            {
              icon: Award,
              label: "Accuracy Gain",
              value: `+${accImprovement}%`,
              sub: `${metrics.accuracy[0]}% → ${metrics.accuracy[metrics.accuracy.length - 1]}%`,
              color: "#fb923c",
            },
            {
              icon: TrendingDown,
              label: "Final Perplexity",
              value: metrics.perplexity[metrics.perplexity.length - 1].toFixed(2),
              sub: `from ${metrics.perplexity[0].toFixed(2)} (base)`,
              color: "#67e8f9",
            },
          ].map((stat, i) => {
            const Icon = stat.icon;
            return (
              <div key={i} className="glass-card p-5">
                <div className="flex items-center justify-between mb-3">
                  <Icon className="w-4 h-4 text-slate-500" />
                  <span className="text-slate-600 text-xs">800 steps</span>
                </div>
                <div className="text-2xl font-black mb-1" style={{ color: stat.color }}>
                  {stat.value}
                </div>
                <div className="text-white font-medium text-sm mb-0.5">{stat.label}</div>
                <div className="text-slate-500 text-xs">{stat.sub}</div>
              </div>
            );
          })}
        </div>

        {/* Loss curves */}
        <div className="glass-card p-6 mb-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-white font-bold text-lg">Training & Validation Loss</h2>
              <p className="text-slate-500 text-sm">Cross-entropy loss over 800 training steps (3 epochs)</p>
            </div>
            <div className="hf-badge">
              🤗 W&amp;B Logged
            </div>
          </div>
          <ResponsiveContainer width="100%" height={280}>
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="trainGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#7c3aed" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#7c3aed" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="valGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#06b6d4" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="step" tick={{ fill: "#64748b", fontSize: 11 }} label={{ value: "Step", position: "insideBottomRight", fill: "#64748b", fontSize: 11 }} />
              <YAxis tick={{ fill: "#64748b", fontSize: 11 }} />
              <Tooltip content={<CustomTooltip />} />
              <Legend wrapperStyle={{ color: "#94a3b8", fontSize: 12 }} />
              <Area type="monotone" dataKey="Train Loss" stroke="#7c3aed" fill="url(#trainGrad)" strokeWidth={2.5} dot={false} />
              <Area type="monotone" dataKey="Val Loss" stroke="#06b6d4" fill="url(#valGrad)" strokeWidth={2.5} dot={false} strokeDasharray="6 3" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* 2-col charts */}
        <div className="grid md:grid-cols-2 gap-6 mb-6">
          {/* Perplexity */}
          <div className="glass-card p-6">
            <h3 className="text-white font-bold mb-1">Perplexity Over Training</h3>
            <p className="text-slate-500 text-xs mb-4">Lower = better language understanding</p>
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                <XAxis dataKey="step" tick={{ fill: "#64748b", fontSize: 10 }} />
                <YAxis tick={{ fill: "#64748b", fontSize: 10 }} />
                <Tooltip content={<CustomTooltip />} />
                <Line
                  type="monotone"
                  dataKey="Perplexity"
                  stroke="#ec4899"
                  strokeWidth={2.5}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* BLEU score */}
          <div className="glass-card p-6">
            <h3 className="text-white font-bold mb-1">BLEU-4 Score Progression</h3>
            <p className="text-slate-500 text-xs mb-4">Higher = better output quality vs reference</p>
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="bleuGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                <XAxis dataKey="step" tick={{ fill: "#64748b", fontSize: 10 }} />
                <YAxis tick={{ fill: "#64748b", fontSize: 10 }} />
                <Tooltip content={<CustomTooltip />} />
                <Area type="monotone" dataKey="BLEU-4" stroke="#10b981" fill="url(#bleuGrad)" strokeWidth={2.5} dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Benchmark comparison bar chart */}
        <div className="glass-card p-6 mb-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-white font-bold text-lg">Base vs Fine-tuned Benchmark</h2>
              <p className="text-slate-500 text-sm">Side-by-side comparison on {domain} domain tasks</p>
            </div>
            <div className="flex items-center gap-4 text-xs">
              <div className="flex items-center gap-1.5">
                <div className="w-3 h-3 rounded-sm bg-slate-600" />
                <span className="text-slate-400">Base Model</span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="w-3 h-3 rounded-sm" style={{ background: activeDomain.color }} />
                <span className="text-slate-400">Fine-tuned</span>
              </div>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={benchmarkData} layout="vertical" margin={{ left: 20, right: 30 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" horizontal={false} />
              <XAxis type="number" tick={{ fill: "#64748b", fontSize: 10 }} domain={[0, 100]} />
              <YAxis type="category" dataKey="name" tick={{ fill: "#94a3b8", fontSize: 11 }} width={140} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="Base" fill="#334155" radius={[0, 4, 4, 0]} />
              <Bar dataKey="Fine-tuned" fill={activeDomain.color} radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Metric table */}
        <div className="glass-card p-6 mb-6">
          <h2 className="text-white font-bold text-lg mb-5">Detailed Evaluation Results</h2>
          <div className="overflow-x-auto">
            <table className="metric-table w-full">
              <thead>
                <tr className="border-b border-slate-700/50">
                  <th className="text-left">Metric</th>
                  <th className="text-right">Base Llama 3.1</th>
                  <th className="text-right">LoRA Fine-tuned</th>
                  <th className="text-right">Improvement</th>
                  <th className="text-right">Status</th>
                </tr>
              </thead>
              <tbody>
                {benchmarks.map((b, i) => {
                  const improvement = b.higherBetter
                    ? b.finetuned - b.base
                    : b.base - b.finetuned;
                  const pct = ((Math.abs(b.finetuned - b.base) / b.base) * 100).toFixed(1);
                  const isGood = b.higherBetter ? b.finetuned > b.base : b.finetuned < b.base;
                  return (
                    <tr key={i} className="transition-colors">
                      <td className="text-white font-medium">{b.metric}</td>
                      <td className="text-right text-slate-400 font-mono">
                        {b.base.toFixed(b.base < 1 ? 3 : 1)}{b.unit}
                      </td>
                      <td className="text-right font-mono font-semibold" style={{ color: activeDomain.color }}>
                        {b.finetuned.toFixed(b.finetuned < 1 ? 3 : 1)}{b.unit}
                      </td>
                      <td className="text-right font-semibold">
                        <span className={isGood ? "metric-up" : "metric-down"}>
                          {isGood ? "+" : "-"}{pct}%
                        </span>
                      </td>
                      <td className="text-right">
                        <span className={`text-xs px-2 py-0.5 rounded-full ${isGood ? "bg-green-500/15 text-green-400" : "bg-red-500/15 text-red-400"}`}>
                          {isGood ? "✓ Improved" : "↑ Needs work"}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* LoRA config card */}
        <div className="glass-card p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-white font-bold text-lg">LoRA Training Configuration</h2>
            <a
              href="https://huggingface.co/docs/peft/index"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 text-xs text-purple-400 hover:text-purple-300 transition-colors"
            >
              PEFT Docs <ExternalLink className="w-3 h-3" />
            </a>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: "Base Model", value: "Mistral-7B-Instruct-v0.2" },
              { label: "LoRA Rank (r)", value: String(loraConfig.rank) },
              { label: "Alpha (α)", value: String(loraConfig.alpha) },
              { label: "Dropout", value: String(loraConfig.dropout) },
              { label: "Trainable Params", value: "6.8M (0.094%)" },
              { label: "Batch Size", value: `${loraConfig.batchSize} × ${loraConfig.gradAccumulation} = ${loraConfig.effectiveBatch}` },
              { label: "Learning Rate", value: "2e-4 (cosine)" },
              { label: "Quantization", value: loraConfig.quantization },
              { label: "Optimizer", value: loraConfig.optimizer },
              { label: "Scheduler", value: "cosine + warmup" },
              { label: "Training Time", value: loraConfig.trainingTime },
              { label: "GPU", value: loraConfig.gpuUsed },
            ].map((item, i) => (
              <div key={i} className="p-3 rounded-lg bg-slate-800/50 border border-slate-700/40">
                <div className="text-slate-500 text-xs mb-1">{item.label}</div>
                <div className="text-white font-semibold text-sm font-mono">{item.value}</div>
              </div>
            ))}
          </div>

          <div className="mt-4 p-3 rounded-xl border border-cyan-500/20 bg-cyan-500/5 flex items-start gap-2">
            <Info className="w-4 h-4 text-cyan-400 mt-0.5 flex-shrink-0" />
            <p className="text-slate-400 text-xs leading-relaxed">
              Target modules: <span className="text-cyan-400 font-mono">q_proj, v_proj, k_proj, o_proj</span> (all attention projections).
              The adapter was trained for 3 epochs on domain-specific instruction pairs, with gradient checkpointing enabled to reduce VRAM usage.
              Checkpoints saved to HuggingFace Hub every 100 steps.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
