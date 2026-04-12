

## Plan: Upgrade BrainGenie AI for Deep Reasoning and Quality Questions

### Problem

The current BrainGenie has three critical weaknesses preventing WAEC/NECO-quality questions:

1. **Weak model** — Uses `google/gemini-2.5-flash` (a fast, cheap model optimized for speed, not depth). WAEC/NECO questions require deep subject mastery, nuanced distractors, and Bloom's taxonomy alignment.

2. **Shallow document processing** — Sends raw truncated text (15,000 chars) directly to the question generator in a single call. The AI cannot deeply understand the material — it just pattern-matches surface content.

3. **No reasoning** — The API call has no `reasoning` parameter. The model generates questions impulsively without "thinking through" whether distractors are plausible, whether theory questions test real understanding, or whether difficulty is properly distributed.

### Solution: Two-Phase Architecture

Replace the single-call approach with a **two-phase pipeline**:

**Phase 1 — Deep Analysis** (uses reasoning model)
- Send the full document text to a powerful model (`google/gemini-2.5-pro`) with `reasoning: { effort: "high" }`
- Ask it to produce a structured **content analysis**: key concepts, topics, definitions, formulas, relationships, difficulty tiers, and Bloom's taxonomy mapping
- This phase "reads and understands" the material like a human teacher would before setting questions

**Phase 2 — Question Generation** (uses the analysis)
- Feed the structured analysis (not raw text) into the question generation call
- The AI now has a conceptual map, not just raw text, so it can:
  - Create plausible distractors that test real misconceptions
  - Write theory questions that require genuine understanding
  - Distribute difficulty properly across cognitive levels
  - Avoid shallow recall-only questions

### Changes

**1. Edge Function: `supabase/functions/braingenie-generate/index.ts`**

- **Increase document limit**: From 15,000 to 30,000 characters (Pro model handles large context)
- **Phase 1 — Analyze**: New function `analyzeDocument()` that calls `google/gemini-2.5-pro` with reasoning enabled (`effort: "high"`) to extract a structured content analysis from the document
- **Phase 2 — Generate**: Pass the analysis output (key concepts, topic hierarchy, common misconceptions, formulas) alongside the original text into the question generation call
- **Upgrade generation model**: Switch from `gemini-2.5-flash` to `google/gemini-2.5-pro` for the generation call too, with `reasoning: { effort: "medium" }`
- **Improved system prompt**: Add explicit instructions for:
  - Creating plausible distractors based on common student misconceptions
  - Ensuring theory questions require synthesis, not just recall
  - Matching exact WAEC/NECO phrasing conventions (e.g., "Which of the following...", "State five reasons why...")
  - Proper difficulty distribution with specific cognitive-level targets per section

**2. Frontend: `src/modules/braingenie/components/QuestionGeneratorForm.tsx`**

- Add a "Generation Quality" selector: **Standard** (faster, uses flash) vs **Deep Analysis** (slower but WAEC/NECO quality, uses pro with reasoning)
- Show a progress indicator explaining the two phases: "Phase 1: Analyzing study material..." then "Phase 2: Generating questions..."
- Update the generate payload to include a `quality` field

**3. Hook: `src/modules/braingenie/hooks/useBrainGenie.ts`**

- Pass the `quality` parameter to the edge function

**4. Types: `src/modules/braingenie/types/index.ts`**

- Add `quality?: 'standard' | 'deep'` to `GeneratePayload`

### Technical Detail

Phase 1 analysis prompt structure:
```text
Analyze this study material and extract:
1. Core topics and subtopics (hierarchical)
2. Key definitions and their nuances
3. Important formulas/equations with contexts
4. Common student misconceptions per topic
5. Relationships between concepts
6. Difficulty tiers (what's basic recall vs requires application)
7. Real-world application examples

Return as structured JSON using the analyze_content tool.
```

Phase 2 receives this analysis and generates questions that specifically target misconceptions as distractors, test concept relationships in theory questions, and use real-world applications for higher cognitive levels.

### Files Modified

| File | Change |
|------|--------|
| `supabase/functions/braingenie-generate/index.ts` | Two-phase pipeline, model upgrade, reasoning, increased context |
| `src/modules/braingenie/components/QuestionGeneratorForm.tsx` | Quality selector, two-phase progress feedback |
| `src/modules/braingenie/hooks/useBrainGenie.ts` | Pass quality param |
| `src/modules/braingenie/types/index.ts` | Add quality to GeneratePayload |

