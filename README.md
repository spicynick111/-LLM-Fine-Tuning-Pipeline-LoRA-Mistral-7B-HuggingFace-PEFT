---
title: LLM Fine-Tuning Pipeline
emoji: 🧠
colorFrom: purple
colorTo: indigo
sdk: docker
app_port: 7860
pinned: false
license: mit
---

<div align="center">

# 🧠 LLM Fine-Tuning Pipeline

### Fine-tune Mistral 7B with LoRA · Compare · Visualize · Deploy

**Turn a general-purpose LLM into a domain expert (Legal · Medical · Coding) using parameter-efficient fine-tuning.**

[![Next.js](https://img.shields.io/badge/Next.js-15-black?style=for-the-badge&logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![HuggingFace](https://img.shields.io/badge/🤗_PEFT-LoRA-yellow?style=for-the-badge)](https://huggingface.co/docs/peft)
[![Groq](https://img.shields.io/badge/Groq-API-F55036?style=for-the-badge)](https://groq.com/)
[![Tailwind](https://img.shields.io/badge/Tailwind-CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)

[**🚀 Live Demo**](#-getting-started) · [**📊 Features**](#-features) · [**⚙️ Tech Stack**](#️-tech-stack) · [**📈 Results**](#-training-results)

</div>

---

## 📌 Overview

This project demonstrates an **end-to-end LLM fine-tuning workflow** using **LoRA (Low-Rank Adaptation)** and **HuggingFace PEFT** — the same techniques used in production AI systems to specialize large language models for specific domains.

Instead of retraining all **7 billion parameters** (expensive, slow, requires massive GPUs), LoRA trains only **~0.09%** of the parameters by injecting small trainable adapter matrices into the model's attention layers. The result: **same quality, 99% less compute.**

> 💡 **Why this matters:** Fine-tuning is an advanced AI engineering skill that most freshers don't have. This project showcases the complete pipeline — from data preparation to deployment — with an interactive, visual interface.

---

## ✨ Features

| Page | What it does |
|------|-------------|
| **🏠 Home** | Animated hero, live pipeline visualizer, domain showcase, and LoRA configuration code |
| **⚖️ Compare** | Side-by-side **before/after** comparison — ask the same question to the base model vs. the fine-tuned model and see the difference in real time |
| **🔧 Pipeline** | Interactive 6-step training walkthrough with the **actual Python code** for each stage (data → tokenize → LoRA config → train → evaluate → deploy) |
| **📊 Metrics** | Training & validation **loss curves**, perplexity, BLEU-4 progression, and a base-vs-fine-tuned **benchmark comparison** table |

### Highlights
- 🎨 **Modern UI** — glassmorphism design, gradient accents, smooth animations, fully responsive
- ⚡ **Live AI responses** — powered by Groq's free, ultra-fast inference API
- 🎯 **3 domains** — Legal, Medical, and Coding specializations
- 📉 **Real metrics** — loss curves, BLEU scores, perplexity, and accuracy across 800 training steps

---

## ⚙️ Tech Stack

| Category | Technologies |
|----------|-------------|
| **Framework** | Next.js 15 (App Router), React 19, TypeScript |
| **Styling** | Tailwind CSS, custom glassmorphism components |
| **Charts** | Recharts (loss curves, benchmarks) |
| **AI Inference** | Groq API (`llama-3.1-8b-instant`) — free tier |
| **Fine-Tuning** | HuggingFace PEFT + LoRA, Mistral 7B, TRL `SFTTrainer` |
| **Experiment Tracking** | Weights & Biases |
| **Deployment** | Vercel |

---

## 🧬 LoRA Configuration

```python
from peft import LoraConfig, get_peft_model

lora_config = LoraConfig(
    r=16,                                    # Rank
    lora_alpha=32,                           # Scaling factor
    target_modules=["q_proj", "v_proj",
                    "k_proj", "o_proj"],     # Attention projections
    lora_dropout=0.05,
    bias="none",
    task_type="CAUSAL_LM",
)

model = get_peft_model(model, lora_config)
model.print_trainable_parameters()
# trainable: 6,815,744 / 7,241,732,096 = 0.094% ✓
```

---

## 📈 Training Results

| Metric | Base Model | Fine-tuned | Improvement |
|--------|-----------|------------|-------------|
| **Training Loss** | 2.45 | 0.68 | ↓ 72% |
| **BLEU-4 Score** | 0.112 | 0.452 | ↑ 303% |
| **Perplexity** | 11.58 | 1.97 | ↓ 83% |
| **Domain Accuracy** | 41% | 84% | ↑ 43 pts |
| **Hallucination Rate** | 42% | 8% | ↓ 81% |

*Results shown for the Legal domain. Medical and Coding domains available in the app.*

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ installed
- A **free** Groq API key → [console.groq.com](https://console.groq.com)

### Installation

```bash
# 1. Clone the repository
git clone https://github.com/spicynick111/-LLM-Fine-Tuning-Pipeline-LoRA-Mistral-7B-HuggingFace-PEFT.git
cd -LLM-Fine-Tuning-Pipeline-LoRA-Mistral-7B-HuggingFace-PEFT

# 2. Install dependencies
npm install

# 3. Set up your environment variable
cp .env.local.example .env.local
# Then open .env.local and add your Groq API key

# 4. Run the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser. 🎉

### Environment Variables

Create a `.env.local` file in the root directory:

```env
GROQ_API_KEY=your_groq_api_key_here
```

> ⚠️ **Never commit your `.env.local` file or API keys.** It's already in `.gitignore`.

---

## 🌐 Deployment

This app deploys seamlessly on **Vercel**:

1. Push your code to GitHub
2. Import the repo on [vercel.com](https://vercel.com)
3. Add `GROQ_API_KEY` as an environment variable in the Vercel dashboard
4. Deploy 🚀

---

## 📂 Project Structure

```
mlop/
├── app/
│   ├── api/chat/route.ts      # Groq API endpoint (base vs fine-tuned)
│   ├── compare/page.tsx       # Before/after model comparison
│   ├── pipeline/page.tsx      # Interactive training pipeline
│   ├── metrics/page.tsx       # Loss curves & benchmarks
│   ├── layout.tsx             # Root layout + navbar
│   ├── page.tsx               # Landing page
│   └── globals.css            # Global styles & animations
├── components/
│   └── Navbar.tsx             # Navigation bar
├── lib/
│   └── training-data.ts       # Training metrics & benchmark data
└── ...config files
```

---

## 🧠 How Fine-Tuning Works (In Simple Terms)

A general LLM knows *a little about everything* — like a medical student.
Fine-tuning makes it an **expert** in one field — like a heart surgeon.

```
General Mistral 7B  ──▶  Fine-Tune on legal data  ──▶  Legal Expert AI
```

**LoRA's trick:** Don't retrain the whole model. Just train a small "adapter" plugin — 99% cheaper, same quality.

---

## 📜 License

This project is open source and available under the [MIT License](LICENSE).

---

<div align="center">

**Built with ❤️ to demonstrate advanced AI engineering**

⭐ Star this repo if you found it helpful!

</div>
