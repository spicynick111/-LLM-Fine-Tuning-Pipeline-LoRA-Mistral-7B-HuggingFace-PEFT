export type DomainKey = "legal" | "medical" | "coding";

export const trainingMetrics: Record<
  DomainKey,
  {
    steps: number[];
    trainLoss: number[];
    valLoss: number[];
    perplexity: number[];
    bleu: number[];
    accuracy: number[];
    learningRate: number[];
  }
> = {
  legal: {
    steps: [0, 50, 100, 150, 200, 250, 300, 350, 400, 450, 500, 550, 600, 650, 700, 750, 800],
    trainLoss: [2.45, 2.18, 1.96, 1.78, 1.62, 1.49, 1.38, 1.28, 1.19, 1.11, 1.04, 0.97, 0.91, 0.85, 0.80, 0.74, 0.68],
    valLoss:   [2.38, 2.14, 1.93, 1.76, 1.61, 1.48, 1.38, 1.29, 1.21, 1.14, 1.08, 1.02, 0.97, 0.92, 0.88, 0.83, 0.76],
    perplexity:[11.58,8.84, 7.10, 5.93, 5.03, 4.44, 3.97, 3.63, 3.29, 3.10, 2.83, 2.64, 2.48, 2.34, 2.23, 2.10, 1.97],
    bleu:      [0.112,0.152,0.192,0.231,0.268,0.298,0.323,0.345,0.364,0.381,0.396,0.409,0.420,0.430,0.439,0.445,0.452],
    accuracy:  [41,  48,  54,  59,  63,  67,  70,  73,  75,  77,  79,  80,  81,  82,  83,  84,  84],
    learningRate: [2e-4,2e-4,1.98e-4,1.94e-4,1.88e-4,1.80e-4,1.70e-4,1.58e-4,1.46e-4,1.32e-4,1.18e-4,1.04e-4,9e-5,7.8e-5,6.6e-5,5.4e-5,4.4e-5],
  },
  medical: {
    steps: [0, 50, 100, 150, 200, 250, 300, 350, 400, 450, 500, 550, 600, 650, 700, 750, 800],
    trainLoss: [2.51, 2.24, 2.01, 1.83, 1.67, 1.53, 1.41, 1.31, 1.22, 1.14, 1.07, 1.00, 0.94, 0.88, 0.83, 0.78, 0.73],
    valLoss:   [2.44, 2.19, 1.98, 1.82, 1.67, 1.54, 1.44, 1.35, 1.27, 1.20, 1.14, 1.08, 1.03, 0.98, 0.94, 0.90, 0.85],
    perplexity:[12.29,9.38, 7.43, 6.17, 5.31, 4.62, 4.10, 3.71, 3.39, 3.12, 2.92, 2.72, 2.56, 2.41, 2.29, 2.18, 2.06],
    bleu:      [0.098,0.138,0.176,0.213,0.247,0.277,0.302,0.324,0.343,0.360,0.374,0.387,0.398,0.408,0.416,0.423,0.430],
    accuracy:  [38,  45,  51,  56,  60,  64,  67,  70,  72,  74,  76,  77,  78,  79,  80,  81,  82],
    learningRate: [2e-4,2e-4,1.98e-4,1.94e-4,1.88e-4,1.80e-4,1.70e-4,1.58e-4,1.46e-4,1.32e-4,1.18e-4,1.04e-4,9e-5,7.8e-5,6.6e-5,5.4e-5,4.4e-5],
  },
  coding: {
    steps: [0, 50, 100, 150, 200, 250, 300, 350, 400, 450, 500, 550, 600, 650, 700, 750, 800],
    trainLoss: [2.38, 2.08, 1.84, 1.65, 1.48, 1.34, 1.22, 1.12, 1.03, 0.95, 0.88, 0.81, 0.75, 0.70, 0.65, 0.60, 0.56],
    valLoss:   [2.31, 2.03, 1.80, 1.63, 1.47, 1.34, 1.23, 1.14, 1.06, 0.99, 0.93, 0.87, 0.82, 0.77, 0.73, 0.70, 0.67],
    perplexity:[10.82,8.04, 6.30, 5.18, 4.35, 3.82, 3.39, 3.10, 2.80, 2.59, 2.41, 2.25, 2.12, 2.01, 1.92, 1.82, 1.75],
    bleu:      [0.131,0.178,0.221,0.261,0.297,0.328,0.354,0.375,0.395,0.413,0.428,0.441,0.453,0.463,0.471,0.479,0.485],
    accuracy:  [45,  53,  59,  65,  69,  73,  76,  78,  80,  82,  84,  85,  86,  87,  88,  88,  89],
    learningRate: [2e-4,2e-4,1.98e-4,1.94e-4,1.88e-4,1.80e-4,1.70e-4,1.58e-4,1.46e-4,1.32e-4,1.18e-4,1.04e-4,9e-5,7.8e-5,6.6e-5,5.4e-5,4.4e-5],
  },
};

export const benchmarkComparison: Record<
  DomainKey,
  { metric: string; base: number; finetuned: number; unit: string; higherBetter: boolean }[]
> = {
  legal: [
    { metric: "Legal Accuracy", base: 41.2, finetuned: 84.2, unit: "%", higherBetter: true },
    { metric: "BLEU-4 Score", base: 0.112, finetuned: 0.452, unit: "", higherBetter: true },
    { metric: "Perplexity", base: 11.58, finetuned: 1.97, unit: "", higherBetter: false },
    { metric: "Citation Precision", base: 18.3, finetuned: 76.8, unit: "%", higherBetter: true },
    { metric: "Hallucination Rate", base: 42.1, finetuned: 8.3, unit: "%", higherBetter: false },
    { metric: "ROUGE-L", base: 0.211, finetuned: 0.612, unit: "", higherBetter: true },
  ],
  medical: [
    { metric: "Clinical Accuracy", base: 38.7, finetuned: 82.1, unit: "%", higherBetter: true },
    { metric: "BLEU-4 Score", base: 0.098, finetuned: 0.430, unit: "", higherBetter: true },
    { metric: "Perplexity", base: 12.29, finetuned: 2.06, unit: "", higherBetter: false },
    { metric: "Drug Interaction Acc.", base: 21.4, finetuned: 79.3, unit: "%", higherBetter: true },
    { metric: "Hallucination Rate", base: 47.8, finetuned: 9.1, unit: "%", higherBetter: false },
    { metric: "ICD Coding Accuracy", base: 29.2, finetuned: 81.7, unit: "%", higherBetter: true },
  ],
  coding: [
    { metric: "Code Correctness", base: 44.8, finetuned: 89.3, unit: "%", higherBetter: true },
    { metric: "BLEU-4 Score", base: 0.131, finetuned: 0.485, unit: "", higherBetter: true },
    { metric: "Perplexity", base: 10.82, finetuned: 1.75, unit: "", higherBetter: false },
    { metric: "Pass@1 (HumanEval)", base: 38.4, finetuned: 74.8, unit: "%", higherBetter: true },
    { metric: "Syntax Error Rate", base: 31.2, finetuned: 4.7, unit: "%", higherBetter: false },
    { metric: "Time Complexity Acc.", base: 52.1, finetuned: 88.9, unit: "%", higherBetter: true },
  ],
};

export const loraConfig = {
  baseModel: "mistralai/Mistral-7B-Instruct-v0.2",
  rank: 16,
  alpha: 32,
  dropout: 0.05,
  targetModules: ["q_proj", "v_proj", "k_proj", "o_proj"],
  trainableParams: 6_815_744,
  totalParams: 7_241_732_096,
  trainablePercent: 0.094,
  batchSize: 4,
  gradAccumulation: 4,
  effectiveBatch: 16,
  learningRate: 2e-4,
  epochs: 3,
  maxSeqLen: 2048,
  quantization: "4-bit NF4",
  optimizer: "AdamW (paged)",
  scheduler: "cosine with warmup",
  warmupRatio: 0.03,
  gpuUsed: "NVIDIA A100 80GB",
  trainingTime: "4h 23min",
};
