import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

function buildSystemPrompt(examBoard: string, subject: string, classLevel: string): string {
  const base = `You are BrainGenie AI, an expert Nigerian examination question setter. You generate high-quality exam questions for ${subject} at ${classLevel} level.

CRITICAL RULES:
- All objective questions MUST have exactly 5 options: A, B, C, D, E
- Questions must be curriculum-aligned for Nigerian schools
- Use proper Nigerian English conventions
- Each question must have a clear, unambiguous correct answer
- Cognitive levels: knowledge (recall), comprehension (understanding), application (using knowledge), analysis (breaking down)
- Theory questions must include detailed model answers
- Marks allocation must be realistic
- For comprehension questions, include a passage_text field with the reading passage
- For theory/essay questions that have sub-parts, use sub_questions array with label (a, b, c), text, marks, and model_answer`;

  switch (examBoard) {
    case "jamb":
      return `${base}

JAMB (UTME) FORMAT:
- ALL questions are objective (multiple choice) with options A-E
- Questions test recall, comprehension, and application
- No ambiguous options — one clearly correct answer
- Time: 60 minutes for the full paper
- Difficulty spread: 40% knowledge, 30% comprehension, 20% application, 10% analysis
- Each question carries 1 mark`;

    case "waec":
      return `${base}

WAEC (WASSCE) FORMAT:
- Section A: Objective questions with options A-E (typically 50 questions, 1 mark each)
- Section B: Structured theory questions requiring step-by-step answers (typically 4-6 questions, 10-15 marks each)
  * Theory questions SHOULD have sub_questions with parts (a), (b), (c) etc., each with its own marks and model_answer
- Section C: Essay questions requiring detailed discussion (typically 2-3 questions, 20-25 marks each)
- Theory questions MUST include model answers
- Mark allocation must be specified for each sub-question`;

    case "neco":
      return `${base}

NECO (SSCE) FORMAT:
- Paper 1: Objective questions with options A-E (typically 60 questions)
- Paper 2: Theory/Essay questions with detailed working expected
  * Theory questions SHOULD have sub_questions with parts (a), (b), (c) etc.
- Theory questions must include marking scheme/model answers
- Questions should follow NECO's standard phrasing conventions
- Difficulty: progressive within each section`;

    default:
      return `${base}

CUSTOM FORMAT:
- Mix of objective (A-E) and theory questions as specified
- Include model answers for theory questions
- Allocate marks appropriately`;
  }
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { documentText, subject, classLevel, examBoard, questionCount, sections } = await req.json();

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY is not configured");

    // Increased to 15000 chars for bigger documents
    const truncatedText = documentText?.slice(0, 15000) || "";

    const systemPrompt = buildSystemPrompt(examBoard, subject, classLevel);

    let sectionInstructions = "";
    if (sections && sections.length > 0) {
      sectionInstructions = "\n\nGenerate questions for these sections:\n" +
        sections.map((s: any) => `- Section ${s.section}: ${s.count} ${s.type} questions`).join("\n");
    } else {
      sectionInstructions = `\n\nGenerate ${questionCount} questions total.`;
    }

    const userPrompt = `Based on the following study material, generate exam questions.

STUDY MATERIAL:
---
${truncatedText}
---

${sectionInstructions}

Subject: ${subject}
Class: ${classLevel}
Exam Board: ${examBoard.toUpperCase()}

IMPORTANT: For theory questions in WAEC/NECO format, use sub_questions to break them into parts (a), (b), (c) with individual marks and model answers.
For comprehension questions, provide the passage_text field.

Generate the questions now using the generate_questions tool.`;

    const toolDef = {
      type: "function" as const,
      function: {
        name: "generate_questions",
        description: "Generate structured exam questions in Nigerian exam format",
        parameters: {
          type: "object",
          properties: {
            questions: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  question_number: { type: "number" },
                  question_text: { type: "string" },
                  question_type: { type: "string", enum: ["objective", "theory", "essay", "comprehension", "fill_in_gap"] },
                  option_a: { type: "string" },
                  option_b: { type: "string" },
                  option_c: { type: "string" },
                  option_d: { type: "string" },
                  option_e: { type: "string" },
                  correct_answer: { type: "string", description: "For objectives: A, B, C, D, or E. For theory: brief answer." },
                  marks: { type: "number" },
                  cognitive_level: { type: "string", enum: ["knowledge", "comprehension", "application", "analysis"] },
                  section: { type: "string", enum: ["A", "B", "C"] },
                  model_answer: { type: "string", description: "Detailed answer for theory/essay questions" },
                  passage_text: { type: "string", description: "Reading passage for comprehension questions" },
                  sub_questions: {
                    type: "array",
                    description: "Sub-parts for theory questions e.g. (a), (b), (c)",
                    items: {
                      type: "object",
                      properties: {
                        label: { type: "string", description: "e.g. a, b, c" },
                        text: { type: "string" },
                        marks: { type: "number" },
                        model_answer: { type: "string" },
                      },
                      required: ["label", "text", "marks"],
                    },
                  },
                },
                required: ["question_number", "question_text", "question_type", "correct_answer", "marks", "cognitive_level", "section"],
                additionalProperties: false,
              },
            },
          },
          required: ["questions"],
          additionalProperties: false,
        },
      },
    };

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        tools: [toolDef],
        tool_choice: { type: "function", function: { name: "generate_questions" } },
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "Rate limit exceeded. Please try again in a moment." }), {
          status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: "AI credits exhausted. Please add credits to continue." }), {
          status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const t = await response.text();
      console.error("AI gateway error:", response.status, t);
      return new Response(JSON.stringify({ error: "AI generation failed" }), {
        status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const data = await response.json();
    const toolCall = data.choices?.[0]?.message?.tool_calls?.[0];

    if (!toolCall?.function?.arguments) {
      console.error("No tool call in response:", JSON.stringify(data));
      return new Response(JSON.stringify({ error: "AI did not return structured questions" }), {
        status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const parsed = JSON.parse(toolCall.function.arguments);

    return new Response(JSON.stringify({ questions: parsed.questions }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("braingenie-generate error:", e);
    return new Response(
      JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
