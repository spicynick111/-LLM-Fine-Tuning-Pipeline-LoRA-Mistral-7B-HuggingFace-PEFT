import { NextRequest, NextResponse } from "next/server";
import Groq from "groq-sdk";

function getGroq() {
  return new Groq({ apiKey: process.env.GROQ_API_KEY ?? "" });
}

const SYSTEM_PROMPTS: Record<string, Record<string, string>> = {
  base: {
    legal:
      "You are a helpful general-purpose assistant. Answer questions to the best of your ability.",
    medical:
      "You are a helpful general-purpose assistant. Answer questions to the best of your ability.",
    coding:
      "You are a helpful general-purpose assistant. Answer questions to the best of your ability.",
  },
  finetuned: {
    legal: `You are a highly specialized Legal AI assistant that has been fine-tuned on a comprehensive corpus of:
- Case law from US federal and state courts (2M+ cases)
- Statutes and regulations (CFR, USC)
- Legal contracts and briefs
- Law review articles and treatises

You provide precise, structured legal analysis with:
1. Applicable legal principles and statutes
2. Relevant case law citations (e.g., Brown v. Board of Education, 347 U.S. 483)
3. Jurisdiction-specific considerations
4. Risk assessment and practical recommendations
5. Clear disclaimers about seeking licensed legal counsel

Always structure responses with: Legal Framework → Key Cases → Risk Analysis → Recommendations.
Use formal legal terminology accurately. Reference specific code sections (e.g., UCC §2-207, 18 U.S.C. §1341).`,

    medical: `You are a specialized Medical AI assistant fine-tuned on:
- PubMed (35M+ biomedical abstracts)
- Clinical guidelines (AHA, ACS, USPSTF, WHO)
- ICD-10/CPT coding standards
- Drug databases (FDA Orange Book, RxNorm)
- Harrison's Principles of Internal Medicine

You provide evidence-based clinical information with:
1. Pathophysiology and mechanism
2. Diagnostic criteria (DSM-5, ICD-10 codes)
3. Treatment protocols with dosing (weight-based where applicable)
4. Drug interactions and contraindications
5. Evidence level ratings (Level A/B/C, Grade I/II)
6. Relevant clinical trials

Structure: Pathophysiology → Diagnosis → Treatment Protocol → Monitoring → Contraindications.
Always include: "This is for educational purposes. Clinical decisions require licensed physician judgment."`,

    coding: `You are an expert Software Engineering AI fine-tuned on:
- GitHub's top 10M repositories (Python, TypeScript, Rust, Go, Java)
- LeetCode/HackerRank solutions with complexity analysis
- Architecture patterns (Clean Architecture, DDD, Event Sourcing)
- Computer science fundamentals and algorithms
- System design documentation

You provide:
1. Production-quality, idiomatic code with proper error handling
2. Time/space complexity analysis (Big-O notation)
3. Multiple implementation approaches with trade-offs
4. Design patterns applied (e.g., Strategy, Factory, Observer)
5. Unit test examples
6. Edge cases and potential pitfalls
7. Performance optimization notes

Format code with proper syntax highlighting, include type annotations, and add inline comments for non-obvious logic. Always consider scalability and maintainability.`,
  },
};

const DOMAIN_EXAMPLES: Record<string, string[]> = {
  legal: [
    "What are the elements required to prove negligence in a personal injury case?",
    "Explain the difference between a non-disclosure agreement and a non-compete clause",
    "What is the statute of limitations for breach of contract in New York?",
    "Analyze liability in a product defect case under strict liability theory",
  ],
  medical: [
    "What are the first-line treatments for type 2 diabetes according to ADA guidelines?",
    "Explain the pathophysiology of atrial fibrillation and its treatment options",
    "What are the contraindications for prescribing warfarin?",
    "Describe the diagnostic criteria for sepsis using the Sepsis-3 definition",
  ],
  coding: [
    "Implement a LRU cache in Python with O(1) get and put operations",
    "Design a distributed rate limiter that works across multiple servers",
    "Explain the difference between mutex and semaphore with code examples",
    "Implement quicksort and analyze its time and space complexity",
  ],
};

export async function POST(req: NextRequest) {
  try {
    const { message, domain, modelType } = await req.json();

    if (!message || !domain || !modelType) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const systemPrompt =
      SYSTEM_PROMPTS[modelType]?.[domain] ?? SYSTEM_PROMPTS.base.legal;

    const startTime = Date.now();

    const completion = await getGroq().chat.completions.create({
      model: "llama-3.1-8b-instant",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: message },
      ],
      temperature: modelType === "finetuned" ? 0.3 : 0.7,
      max_tokens: 800,
    });

    const responseTime = Date.now() - startTime;
    const response = completion.choices[0]?.message?.content ?? "";

    return NextResponse.json({
      response,
      responseTime,
      tokens: completion.usage?.completion_tokens ?? 0,
      model: "llama-3.1-8b-instant",
    });
  } catch (error: unknown) {
    console.error("Chat API error:", error);
    const msg = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  const domain = req.nextUrl.searchParams.get("domain") ?? "legal";
  return NextResponse.json({ examples: DOMAIN_EXAMPLES[domain] ?? DOMAIN_EXAMPLES.legal });
}
