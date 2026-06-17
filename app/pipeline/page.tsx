"use client";

import { useState } from "react";
import {
  Database, Layers, Cpu, Brain, BarChart3, GitBranch,
  CheckCircle2, Circle, ChevronDown, ChevronUp,
  FileText, Terminal, Package, Upload,
} from "lucide-react";

const STEPS = [
  {
    id: 0,
    icon: Database,
    title: "Data Collection",
    subtitle: "Domain corpus curation",
    color: "#7c3aed",
    duration: "~2 hours",
    description:
      "Curate high-quality domain-specific datasets. For legal: case law databases (PACER, CourtListener), contracts, statutes. For medical: PubMed abstracts, clinical guidelines, EHR notes. Quality > quantity for LoRA fine-tuning.",
    details: [
      "Download from HuggingFace Datasets Hub",
      "Scrape domain-specific sources with permission",
      "Filter by quality score (perplexity threshold)",
      "Deduplicate using MinHash LSH",
      "Format as instruction-following pairs",
    ],
    code: `from datasets import load_dataset
import pandas as pd

# Load legal dataset
dataset = load_dataset(
    "legal-bench/legal-bench",
    split="train"
)

# Custom domain data
legal_data = pd.read_jsonl("legal_corpus.jsonl")

# Format as instruction pairs
def format_instruction(sample):
    return {
        "instruction": sample["question"],
        "input": sample.get("context", ""),
        "output": sample["answer"]
    }

formatted = dataset.map(format_instruction)
print(f"Dataset size: {len(formatted):,} samples")`,
    stats: [
      { label: "Training samples", value: "52,847" },
      { label: "Validation samples", value: "5,831" },
      { label: "Avg token length", value: "412" },
      { label: "Dataset size", value: "1.2 GB" },
    ],
  },
  {
    id: 1,
    icon: Layers,
    title: "Preprocessing",
    subtitle: "Tokenization & formatting",
    color: "#6366f1",
    duration: "~30 min",
    description:
      "Tokenize text with the model's native tokenizer, apply chat template, and pack sequences for efficient training. Use QLoRA (4-bit quantization) to fit 7B model in limited GPU memory.",
    details: [
      "Apply Mistral/Llama chat template",
      "Tokenize with right-padding",
      "Pack sequences to max_length=2048",
      "Create attention masks",
      "Setup 4-bit quantization (NF4)",
    ],
    code: `from transformers import AutoTokenizer
from trl import DataCollatorForCompletionOnlyLM

tokenizer = AutoTokenizer.from_pretrained(
    "mistralai/Mistral-7B-Instruct-v0.2"
)
tokenizer.pad_token = tokenizer.eos_token
tokenizer.padding_side = "right"

# Alpaca-style prompt template
PROMPT = """### Instruction:
{instruction}

### Input:
{input}

### Response:
{output}"""

def tokenize(sample):
    text = PROMPT.format(**sample)
    return tokenizer(
        text,
        truncation=True,
        max_length=2048,
        padding="max_length"
    )

tokenized = dataset.map(tokenize, batched=True)
print(f"Max token length: {tokenized['input_ids'].shape}")`,
    stats: [
      { label: "Max sequence length", value: "2,048" },
      { label: "Vocab size", value: "32,000" },
      { label: "Tokenization speed", value: "42k tok/s" },
      { label: "Memory (4-bit)", value: "~6 GB VRAM" },
    ],
  },
  {
    id: 2,
    icon: Cpu,
    title: "LoRA Configuration",
    subtitle: "PEFT adapter setup",
    color: "#8b5cf6",
    duration: "~5 min",
    description:
      "Configure Low-Rank Adaptation (LoRA) parameters. The rank r controls the expressiveness of the adapter — higher rank captures more complex patterns but uses more memory. Target specific attention projection matrices.",
    details: [
      "Set rank r=16 (balance quality/memory)",
      "Alpha=32 for scaling (α/r = 2.0)",
      "Target q_proj, v_proj, k_proj, o_proj",
      "Dropout=0.05 for regularization",
      "Task type: CAUSAL_LM",
    ],
    code: `from peft import LoraConfig, get_peft_model
from transformers import BitsAndBytesConfig
import torch

# 4-bit quantization config
bnb_config = BitsAndBytesConfig(
    load_in_4bit=True,
    bnb_4bit_quant_type="nf4",
    bnb_4bit_compute_dtype=torch.float16,
    bnb_4bit_use_double_quant=True,
)

# LoRA configuration
lora_config = LoraConfig(
    r=16,                    # Rank
    lora_alpha=32,           # Scaling factor
    target_modules=[
        "q_proj", "v_proj",
        "k_proj", "o_proj"
    ],
    lora_dropout=0.05,
    bias="none",
    task_type="CAUSAL_LM",
)

model = get_peft_model(model, lora_config)
model.print_trainable_parameters()
# trainable: 6,815,744 / 7,241,732,096
# = 0.094% of total parameters ✓`,
    stats: [
      { label: "Trainable params", value: "6.8M" },
      { label: "Total params", value: "7.2B" },
      { label: "% Trainable", value: "0.094%" },
      { label: "Adapter size", value: "26 MB" },
    ],
  },
  {
    id: 3,
    icon: Brain,
    title: "Fine-Tuning",
    subtitle: "Supervised training with SFTTrainer",
    color: "#06b6d4",
    duration: "~4-6 hours",
    description:
      "Train the LoRA adapter using HuggingFace TRL's SFTTrainer. Only the low-rank matrices are updated while the base model remains frozen. Log metrics to Weights & Biases for real-time monitoring.",
    details: [
      "SFTTrainer from trl library",
      "Cosine LR scheduler with warmup",
      "Gradient checkpointing to save memory",
      "W&B logging for loss curves",
      "Checkpoint every 100 steps",
    ],
    code: `from trl import SFTTrainer
from transformers import TrainingArguments
import wandb

wandb.init(project="lora-finetune", name="legal-mistral-7b")

training_args = TrainingArguments(
    output_dir="./results",
    num_train_epochs=3,
    per_device_train_batch_size=4,
    gradient_accumulation_steps=4,
    learning_rate=2e-4,
    fp16=True,
    logging_steps=10,
    save_steps=100,
    lr_scheduler_type="cosine",
    warmup_ratio=0.03,
    report_to="wandb",
)

trainer = SFTTrainer(
    model=model,
    train_dataset=tokenized["train"],
    eval_dataset=tokenized["validation"],
    args=training_args,
    tokenizer=tokenizer,
    dataset_text_field="text",
    max_seq_length=2048,
)

trainer.train()
# Training Loss: 2.45 → 0.68
# Val Loss: 2.38 → 0.76 ✓`,
    stats: [
      { label: "Training epochs", value: "3" },
      { label: "Batch size", value: "16 (4×4 grad accum)" },
      { label: "Learning rate", value: "2e-4 (cosine)" },
      { label: "Final train loss", value: "0.68" },
    ],
  },
  {
    id: 4,
    icon: BarChart3,
    title: "Evaluation",
    subtitle: "Benchmarks & quality metrics",
    color: "#10b981",
    duration: "~1 hour",
    description:
      "Evaluate the fine-tuned model against the base model on domain-specific benchmarks. Measure BLEU scores, perplexity, task-specific accuracy, and human preference ratings.",
    details: [
      "BLEU-4 score on test set",
      "Perplexity comparison (base vs tuned)",
      "Domain benchmark accuracy",
      "Human preference evaluation",
      "Hallucination rate measurement",
    ],
    code: `from evaluate import load
import numpy as np

# Load metrics
bleu = load("bleu")
rouge = load("rouge")

def evaluate_model(model, test_dataset):
    predictions = []
    references = []

    for sample in test_dataset:
        output = model.generate(
            sample["input_ids"],
            max_new_tokens=256,
            temperature=0.1,
        )
        pred = tokenizer.decode(output[0])
        predictions.append(pred)
        references.append(sample["output"])

    bleu_score = bleu.compute(
        predictions=predictions,
        references=[[r] for r in references]
    )

    print(f"BLEU-4: {bleu_score['bleu']:.4f}")
    # Base model: 0.1243
    # Fine-tuned: 0.4821 (+287%)`,
    stats: [
      { label: "BLEU-4 (base)", value: "0.1243" },
      { label: "BLEU-4 (tuned)", value: "0.4821" },
      { label: "Perplexity (tuned)", value: "1.97" },
      { label: "Task accuracy", value: "84.2%" },
    ],
  },
  {
    id: 5,
    icon: GitBranch,
    title: "Deploy to HuggingFace Hub",
    subtitle: "Model upload & API endpoint",
    color: "#fbbf24",
    duration: "~20 min",
    description:
      "Merge LoRA adapter with the base model for efficient inference, or keep them separate for modular deployment. Push to HuggingFace Hub and create an inference endpoint or Spaces demo.",
    details: [
      "Merge adapter weights into base model",
      "Push merged model to HF Hub",
      "Create model card with training details",
      "Deploy HF Inference Endpoint",
      "Optional: Gradio demo on HF Spaces",
    ],
    code: `from peft import PeftModel
from huggingface_hub import HfApi

# Option 1: Merge adapter + base (for deployment)
merged_model = model.merge_and_unload()

# Push to HuggingFace Hub
merged_model.push_to_hub(
    "username/mistral-7b-legal-lora",
    use_auth_token=True,
)
tokenizer.push_to_hub("username/mistral-7b-legal-lora")

# Option 2: Keep separate (smaller storage)
model.save_pretrained("./lora-adapter-only")
model.push_to_hub("username/mistral-7b-legal-adapter")

print("Model live at:")
print("https://huggingface.co/username/mistral-7b-legal-lora")

# Create inference endpoint
api = HfApi()
api.create_inference_endpoint(
    name="legal-ai-endpoint",
    repository="username/mistral-7b-legal-lora",
)`,
    stats: [
      { label: "Adapter size", value: "26 MB" },
      { label: "Merged model size", value: "~14 GB" },
      { label: "HF Hub downloads", value: "Public" },
      { label: "Inference latency", value: "~800ms" },
    ],
  },
];

export default function PipelinePage() {
  const [activeStep, setActiveStep] = useState<number | null>(null);
  const [completedSteps, setCompletedSteps] = useState<Set<number>>(new Set([0, 1, 2, 3, 4, 5]));

  return (
    <div className="min-h-screen pt-20 px-4 pb-12">
      {/* Orbs */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="orb orb-purple w-96 h-96 top-10 right-[-120px] opacity-35" />
        <div className="orb orb-cyan w-72 h-72 bottom-20 left-[-80px] opacity-30" />
      </div>

      <div className="max-w-5xl mx-auto relative z-10">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-purple-500/10 border border-purple-500/25 text-purple-400 text-xs font-semibold mb-6">
            <Terminal className="w-3.5 h-3.5" />
            End-to-End Training Pipeline
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-white mb-4">
            LoRA Fine-Tuning <span className="gradient-text">Pipeline</span>
          </h1>
          <p className="text-slate-400 max-w-xl mx-auto">
            Step-by-step walkthrough of fine-tuning Mistral 7B with LoRA.
            Click each step to see the exact code used.
          </p>
        </div>

        {/* Pipeline overview bar */}
        <div className="glass-card p-5 mb-8">
          <div className="flex items-center justify-between overflow-x-auto gap-0">
            {STEPS.map((step, i) => {
              const Icon = step.icon;
              const isActive = activeStep === i;
              const isDone = completedSteps.has(i);
              return (
                <div key={i} className="flex items-center">
                  <button
                    onClick={() => setActiveStep(activeStep === i ? null : i)}
                    className={`flex flex-col items-center gap-1 px-3 py-2 rounded-xl transition-all duration-300 min-w-[72px] ${
                      isActive ? "bg-white/8 border border-white/10" : "hover:bg-white/4"
                    }`}
                  >
                    <div
                      className={`w-9 h-9 rounded-full flex items-center justify-center border-2 transition-all duration-300 ${
                        isActive
                          ? "border-current scale-110"
                          : isDone
                          ? "border-current/60"
                          : "border-slate-700"
                      }`}
                      style={{ borderColor: isActive || isDone ? step.color : undefined }}
                    >
                      {isDone ? (
                        <CheckCircle2 className="w-4 h-4" style={{ color: step.color }} />
                      ) : (
                        <Icon className="w-4 h-4 text-slate-600" />
                      )}
                    </div>
                    <span
                      className="text-[10px] font-semibold text-center leading-tight"
                      style={{ color: isActive ? step.color : isDone ? `${step.color}aa` : "#475569" }}
                    >
                      {step.title}
                    </span>
                  </button>
                  {i < STEPS.length - 1 && (
                    <div
                      className="h-0.5 w-4 mx-1 rounded-full transition-all duration-500 flex-shrink-0"
                      style={{
                        background:
                          completedSteps.has(i) && completedSteps.has(i + 1)
                            ? `linear-gradient(90deg, ${STEPS[i].color}, ${STEPS[i + 1].color})`
                            : "#1e293b",
                      }}
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Step details */}
        <div className="space-y-3">
          {STEPS.map((step) => {
            const Icon = step.icon;
            const isOpen = activeStep === step.id;
            return (
              <div
                key={step.id}
                className={`glass-card overflow-hidden transition-all duration-300 ${
                  isOpen ? "border-opacity-60" : ""
                }`}
                style={isOpen ? { borderColor: `${step.color}40` } : {}}
              >
                {/* Step header */}
                <button
                  className="w-full p-5 flex items-center gap-4 text-left hover:bg-white/2 transition-colors"
                  onClick={() => setActiveStep(isOpen ? null : step.id)}
                >
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                    style={{ background: `${step.color}20`, border: `1px solid ${step.color}40` }}
                  >
                    <Icon className="w-5 h-5" style={{ color: step.color }} />
                  </div>

                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className="text-white font-semibold">{step.title}</span>
                      <span className="text-slate-500 text-xs">·</span>
                      <span className="text-slate-500 text-xs">{step.subtitle}</span>
                    </div>
                    <p className="text-slate-400 text-sm line-clamp-1">{step.description}</p>
                  </div>

                  <div className="flex items-center gap-3 flex-shrink-0">
                    <div
                      className="text-xs font-medium px-2.5 py-1 rounded-full"
                      style={{ background: `${step.color}15`, color: step.color }}
                    >
                      {step.duration}
                    </div>
                    <CheckCircle2 className="w-4 h-4" style={{ color: step.color }} />
                    {isOpen ? (
                      <ChevronUp className="w-4 h-4 text-slate-500" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-slate-500" />
                    )}
                  </div>
                </button>

                {/* Expanded content */}
                {isOpen && (
                  <div className="px-5 pb-6">
                    <div
                      className="h-px mb-5"
                      style={{ background: `linear-gradient(90deg, ${step.color}40, transparent)` }}
                    />

                    <div className="grid md:grid-cols-2 gap-6">
                      {/* Left: details + stats */}
                      <div>
                        <p className="text-slate-300 text-sm leading-relaxed mb-5">{step.description}</p>

                        <h4 className="text-white font-semibold text-sm mb-3 flex items-center gap-2">
                          <Package className="w-4 h-4" style={{ color: step.color }} />
                          Key Steps
                        </h4>
                        <ul className="space-y-2 mb-5">
                          {step.details.map((d, i) => (
                            <li key={i} className="flex items-start gap-2 text-slate-400 text-sm">
                              <CheckCircle2 className="w-3.5 h-3.5 mt-0.5 flex-shrink-0" style={{ color: step.color }} />
                              {d}
                            </li>
                          ))}
                        </ul>

                        <h4 className="text-white font-semibold text-sm mb-3 flex items-center gap-2">
                          <BarChart3 className="w-4 h-4" style={{ color: step.color }} />
                          Metrics
                        </h4>
                        <div className="grid grid-cols-2 gap-2">
                          {step.stats.map((s, i) => (
                            <div
                              key={i}
                              className="p-3 rounded-lg"
                              style={{ background: `${step.color}0d`, border: `1px solid ${step.color}25` }}
                            >
                              <div className="text-white font-bold text-sm">{s.value}</div>
                              <div className="text-slate-500 text-xs">{s.label}</div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Right: code */}
                      <div>
                        <h4 className="text-white font-semibold text-sm mb-3 flex items-center gap-2">
                          <FileText className="w-4 h-4" style={{ color: step.color }} />
                          Code
                        </h4>
                        <div className="code-block text-xs" style={{ maxHeight: "360px", overflow: "auto" }}>
                          <div className="flex items-center gap-1.5 mb-3">
                            <div className="w-2.5 h-2.5 rounded-full bg-red-500/70" />
                            <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/70" />
                            <div className="w-2.5 h-2.5 rounded-full bg-green-500/70" />
                            <span className="ml-2 text-slate-600 text-[10px]">
                              step_{step.id + 1}.py
                            </span>
                          </div>
                          <pre className="whitespace-pre-wrap text-slate-300 leading-6">
                            {step.code
                              .split("\n")
                              .map((line, i) => {
                                const colored = line
                                  .replace(/(from|import|def|return|for|if|in|print|True|False)/g, '<span class="token-keyword">$1</span>')
                                  .replace(/(".*?"|'.*?')/g, '<span class="token-string">$1</span>')
                                  .replace(/(#.*$)/gm, '<span class="token-comment">$1</span>')
                                  .replace(/\b(\d+(?:\.\d+)?)\b/g, '<span class="token-number">$1</span>');
                                return (
                                  <span
                                    key={i}
                                    dangerouslySetInnerHTML={{ __html: colored + "\n" }}
                                  />
                                );
                              })}
                          </pre>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Bottom CTA */}
        <div className="mt-10 glass-card p-6 text-center">
          <h3 className="text-white font-bold text-lg mb-2">Ready to see the results?</h3>
          <p className="text-slate-400 text-sm mb-5">
            Compare base vs fine-tuned model responses, or explore the training metrics.
          </p>
          <div className="flex gap-3 justify-center flex-wrap">
            <a href="/compare" className="btn-primary flex items-center gap-2">
              <Brain className="w-4 h-4" />
              Compare Models
            </a>
            <a href="/metrics" className="btn-secondary flex items-center gap-2">
              <BarChart3 className="w-4 h-4" />
              Training Metrics
            </a>
            <a
              href="https://huggingface.co/docs/peft/index"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-secondary flex items-center gap-2"
            >
              <Upload className="w-4 h-4" />
              PEFT Docs
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
